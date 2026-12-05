#[derive(Debug, Clone, PartialEq)]
pub struct TimedWord {
    pub text: String,
    pub start_ms: u64,
    pub end_ms: u64,
    pub speaker: String,
}

/// Encode mono f32 PCM samples (-1.0..1.0) into a 16-bit signed RIFF/WAVE payload.
pub fn encode_pcm16_wav(samples: &[f32], sample_rate: u32) -> Vec<u8> {
    let data_size = (samples.len() * 2) as u32;
    let mut out = Vec::with_capacity(44 + data_size as usize);

    out.extend_from_slice(b"RIFF");
    out.extend_from_slice(&(36 + data_size).to_le_bytes());
    out.extend_from_slice(b"WAVE");
    out.extend_from_slice(b"fmt ");
    out.extend_from_slice(&16u32.to_le_bytes()); // PCM chunk size
    out.extend_from_slice(&1u16.to_le_bytes()); // PCM format = 1
    out.extend_from_slice(&1u16.to_le_bytes()); // Mono
    out.extend_from_slice(&sample_rate.to_le_bytes());
    out.extend_from_slice(&(sample_rate * 2).to_le_bytes()); // Byte rate
    out.extend_from_slice(&2u16.to_le_bytes()); // Block align
    out.extend_from_slice(&16u16.to_le_bytes()); // Bits per sample
    out.extend_from_slice(b"data");
    out.extend_from_slice(&data_size.to_le_bytes());

    for &sample in samples {
        let clamped = sample.clamp(-1.0, 1.0);
        let pcm = if clamped < 0.0 {
            (clamped * 32768.0) as i16
        } else {
            (clamped * 32767.0) as i16
        };
        out.extend_from_slice(&pcm.to_le_bytes());
    }

    out
}

/// Synthesize deterministic harmonic cadence aligned word-by-word to TimedWord timestamps.
pub fn synthesize_aligned_wav(words: &[TimedWord], total_ms: u64, sample_rate: u32) -> Vec<u8> {
    let duration_sec = (total_ms as f64 / 1000.0).max(0.5);
    let total_samples = (duration_sec * sample_rate as f64).ceil() as usize;
    let mut samples = vec![0.0f32; total_samples];

    for word in words {
        let s0 = ((word.start_ms as f64 / 1000.0) * sample_rate as f64).floor() as usize;
        let s1 = (((word.end_ms as f64 / 1000.0) * sample_rate as f64).floor() as usize)
            .min(total_samples);
        if s1 <= s0 {
            continue;
        }
        let len = (s1 - s0) as f32;
        let speaker_offset = if word.speaker == "Narrator" {
            132.0
        } else {
            let sum: u32 = word.speaker.bytes().map(|b| b as u32).sum();
            150.0 + ((sum % 5) as f32) * 18.0
        };
        let char_sum: u32 = word.text.bytes().map(|b| b as u32).sum();
        let freq = speaker_offset * (0.9 + ((char_sum % 9) as f32) * 0.03);

        for i in 0..(s1 - s0) {
            let t = i as f32 / sample_rate as f32;
            let ratio = i as f32 / len;
            let env = (std::f32::consts::PI * ratio).sin() * (-1.4 * ratio).exp();
            let fundamental = (2.0 * std::f32::consts::PI * freq * t).sin();
            let harmonic = 0.35 * (4.0 * std::f32::consts::PI * freq * t).sin();
            samples[s0 + i] += env * 0.22 * (fundamental + harmonic);
        }
    }

    encode_pcm16_wav(&samples, sample_rate)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn encodes_valid_riff_wave_header_and_samples() {
        let words = vec![
            TimedWord {
                text: "Hello".to_string(),
                start_ms: 0,
                end_ms: 350,
                speaker: "Narrator".to_string(),
            },
            TimedWord {
                text: "world.".to_string(),
                start_ms: 350,
                end_ms: 800,
                speaker: "Holmes".to_string(),
            },
        ];
        let wav = synthesize_aligned_wav(&words, 900, 22050);
        assert_eq!(&wav[0..4], b"RIFF");
        assert_eq!(&wav[8..12], b"WAVE");
        assert_eq!(&wav[12..16], b"fmt ");
        assert_eq!(&wav[36..40], b"data");
        assert!(wav.len() > 44 + 22050);
    }
}
