use crate::wav::TimedWord;

#[derive(Debug, Clone, PartialEq)]
pub struct SpeechSegment {
    pub id: String,
    pub speaker: String,
    pub text: String,
    pub start_ms: u64,
    pub end_ms: u64,
    pub words: Vec<TimedWord>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct ChapterProject {
    pub title: String,
    pub segments: Vec<SpeechSegment>,
    pub words: Vec<TimedWord>,
    pub total_duration_ms: u64,
}

fn detect_speaker(paragraph: &str) -> Option<String> {
    let cues = [
        "said ",
        "asked ",
        "replied ",
        "whispered ",
        "disse ",
        "perguntou ",
        "respondeu ",
    ];
    for cue in cues {
        if let Some(pos) = paragraph.find(cue) {
            let after = &paragraph[pos + cue.len()..];
            let candidate: String = after
                .chars()
                .take_while(|c| c.is_alphabetic() || *c == '-' || *c == '\'')
                .collect();
            if candidate.len() >= 2
                && candidate.chars().next().is_some_and(|c| c.is_uppercase())
            {
                return Some(candidate);
            }
        }
    }
    None
}

fn split_quoted_parts(para: &str) -> Vec<(bool, String)> {
    let mut parts = Vec::new();
    let mut current = String::new();
    let mut in_quote = false;

    for ch in para.chars() {
        let is_open = ch == '"' || ch == '“' || ch == '«';
        let is_close = ch == '"' || ch == '”' || ch == '»';

        if !in_quote && is_open {
            let trimmed = current.trim().to_string();
            if !trimmed.is_empty() {
                parts.push((false, trimmed));
            }
            current.clear();
            current.push(ch);
            in_quote = true;
        } else if in_quote && is_close {
            current.push(ch);
            let trimmed = current.trim().to_string();
            if !trimmed.is_empty() {
                parts.push((true, trimmed));
            }
            current.clear();
            in_quote = false;
        } else {
            current.push(ch);
        }
    }

    let tail = current.trim().to_string();
    if !tail.is_empty() {
        parts.push((in_quote, tail));
    }
    parts
}

pub fn parse_manuscript_and_segment(
    title: &str,
    raw_text: &str,
    words_per_minute: u32,
) -> ChapterProject {
    let wpm = words_per_minute.max(60);
    let base_word_ms = (60_000f64 / wpm as f64).round();
    let normalized = raw_text.replace("\r\n", "\n");

    let mut segments = Vec::new();
    let mut all_words = Vec::new();
    let mut cursor_ms: u64 = 0;
    let mut seg_counter = 1usize;
    let mut last_character = "Character 1".to_string();

    for raw_para in normalized.split("\n\n") {
        let para = raw_para.trim();
        if para.is_empty() || para.starts_with('#') {
            continue;
        }

        if let Some(speaker) = detect_speaker(para) {
            last_character = speaker;
        }

        let chunks = if para.starts_with('—') || para.starts_with("- ") {
            vec![(true, para.to_string())]
        } else {
            split_quoted_parts(para)
        };

        for (is_dialogue, text) in chunks {
            let speaker = if is_dialogue {
                last_character.clone()
            } else {
                "Narrator".to_string()
            };

            let mut seg_words = Vec::new();
            let seg_start = cursor_ms;
            for token in text.split_whitespace() {
                let clean_len = token.chars().filter(|c| c.is_alphanumeric()).count() as f64;
                let factor = (0.65 + clean_len * 0.08).clamp(0.72, 1.55);
                let pause = if token.ends_with('.')
                    || token.ends_with('!')
                    || token.ends_with('?')
                    || token.ends_with(".\"")
                {
                    240
                } else if token.ends_with(',') || token.ends_with(';') || token.ends_with(':') {
                    115
                } else {
                    25
                };
                let dur = (base_word_ms * factor).round() as u64 + pause;
                let tw = TimedWord {
                    text: token.to_string(),
                    start_ms: cursor_ms,
                    end_ms: cursor_ms + dur,
                    speaker: speaker.clone(),
                };
                cursor_ms += dur;
                all_words.push(tw.clone());
                seg_words.push(tw);
            }

            if !seg_words.is_empty() {
                let seg_end = cursor_ms;
                cursor_ms += 180;
                segments.push(SpeechSegment {
                    id: format!("seg-{seg_counter}"),
                    speaker,
                    text,
                    start_ms: seg_start,
                    end_ms: seg_end,
                    words: seg_words,
                });
                seg_counter += 1;
            }
        }
    }

    ChapterProject {
        title: title.to_string(),
        segments,
        words: all_words,
        total_duration_ms: cursor_ms,
    }
}

fn format_vtt_ts(ms: u64) -> String {
    let h = ms / 3_600_000;
    let m = (ms % 3_600_000) / 60_000;
    let s = (ms % 60_000) / 1_000;
    let rem = ms % 1_000;
    format!("{h:02}:{m:02}:{s:02}.{rem:03}")
}

pub fn to_webvtt(project: &ChapterProject) -> String {
    let mut lines = vec!["WEBVTT".to_string(), String::new()];
    for seg in &project.segments {
        lines.push(format!(
            "{} --> {}",
            format_vtt_ts(seg.start_ms),
            format_vtt_ts(seg.end_ms)
        ));
        lines.push(format!("<v {}>{}</v>", seg.speaker, seg.text));
        lines.push(String::new());
    }
    lines.join("\n")
}

pub fn to_srt(project: &ChapterProject) -> String {
    let mut lines = Vec::new();
    for (idx, seg) in project.segments.iter().enumerate() {
        lines.push((idx + 1).to_string());
        lines.push(format!(
            "{} --> {}",
            format_vtt_ts(seg.start_ms).replace('.', ","),
            format_vtt_ts(seg.end_ms).replace('.', ",")
        ));
        lines.push(format!("[{}] {}", seg.speaker, seg.text));
        lines.push(String::new());
    }
    lines.join("\n")
}

fn escape_json(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            other => out.push(other),
        }
    }
    out
}

pub fn to_json(project: &ChapterProject) -> String {
    let mut segs_json = Vec::new();
    for seg in &project.segments {
        let mut words_json = Vec::new();
        for w in &seg.words {
            words_json.push(format!(
                r#"{{"text":"{}","startMs":{},"endMs":{}}}"#,
                escape_json(&w.text),
                w.start_ms,
                w.end_ms
            ));
        }
        segs_json.push(format!(
            r#"{{"id":"{}","speaker":"{}","text":"{}","startMs":{},"endMs":{},"words":[{}]}}"#,
            escape_json(&seg.id),
            escape_json(&seg.speaker),
            escape_json(&seg.text),
            seg.start_ms,
            seg.end_ms,
            words_json.join(",")
        ));
    }
    format!(
        r#"{{"format":"ebookcraft-desktop/v1","title":"{}","totalDurationMs":{},"segments":[{}]}}"#,
        escape_json(&project.title),
        project.total_duration_ms,
        segs_json.join(",")
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn segments_dialogue_and_generates_vtt_srt_json() {
        let prose = "# Mystery\n\nRain fell outside.\n\n\"Where is the key?\" asked Sherlock.\n\n\"Right here,\" replied Watson.";
        let proj = parse_manuscript_and_segment("Mystery", prose, 150);

        assert_eq!(proj.segments.len(), 5);
        assert_eq!(proj.segments[0].speaker, "Narrator");
        assert_eq!(proj.segments[1].speaker, "Sherlock");
        assert_eq!(proj.segments[3].speaker, "Watson");

        let vtt = to_webvtt(&proj);
        assert!(vtt.starts_with("WEBVTT"));
        assert!(vtt.contains("<v Sherlock>"));

        let srt = to_srt(&proj);
        assert!(srt.contains("[Watson]"));

        let json = to_json(&proj);
        assert!(json.contains("ebookcraft-desktop/v1"));
    }
}
