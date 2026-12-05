import type { ByokConfig, SpeechSegment, VoiceProfile, WordToken } from "../types";

export function isWebSpeechAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

/**
 * Compute character offsets of each word within a joined segment string so
 * SpeechSynthesisUtterance.onboundary(charIndex) maps accurately to word tokens.
 */
export function buildWordCharOffsets(words: readonly WordToken[]): number[] {
  const offsets: number[] = [];
  let cursor = 0;
  for (const word of words) {
    offsets.push(cursor);
    cursor += word.text.length + 1;
  }
  return offsets;
}

export function mapCharIndexToWordIndex(offsets: readonly number[], charIndex: number): number {
  if (offsets.length === 0) return -1;
  let best = 0;
  for (let i = 0; i < offsets.length; i += 1) {
    if (offsets[i] <= charIndex) {
      best = i;
    } else {
      break;
    }
  }
  return best;
}

export function pickVoiceForProfile(
  language: string,
  profile: VoiceProfile,
): SpeechSynthesisVoice | null {
  if (!isWebSpeechAvailable()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetLang = language.toLowerCase().startsWith("pt") ? "pt" : "en";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(targetLang));
  const rawPool = matching.length > 0 ? matching : voices;

  // Prefer neural / online / Google voices over robotic legacy SAPI voices
  const pool = [...rawPool].sort((a, b) => {
    const score = (name: string) =>
      (/natural|neural|online/i.test(name) ? 3 : 0) + (/google/i.test(name) ? 2 : 0);
    return score(b.name) - score(a.name);
  });

  const isFemaleTimbre = profile.timbre === "crisp-alto";
  const femaleHint = /female|zira|aria|jenny|ava|emma|sonia|libby|samantha|victoria|karen|maria|francisca|thalita|luciana|google uk english female/i;
  const maleHint = /male|andrew|brian|christopher|ryan|george|david|mark|daniel|alex|antonio|donato|fabio|ricardo|google uk english male/i;

  if (isFemaleTimbre) {
    const f = pool.find((v) => femaleHint.test(v.name));
    if (f) return f;
  } else if (profile.timbre === "deep-bass" || profile.timbre === "warm-baritone") {
    const m = pool.find((v) => maleHint.test(v.name));
    if (m) return m;
  }

  const hash = Array.from(profile.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return pool[hash % pool.length] ?? pool[0];
}

export function speakSegmentWithWebSpeech(params: {
  segment: SpeechSegment;
  voiceProfile: VoiceProfile;
  startLocalWordIndex: number;
  playbackRate: number;
  language: string;
  onWordBoundary: (globalWordIndex: number) => void;
  onEnd: () => void;
  onError: () => void;
}): () => void {
  if (!isWebSpeechAvailable()) {
    params.onError();
    return () => {};
  }

  const sliceWords = params.segment.words.slice(params.startLocalWordIndex);
  if (sliceWords.length === 0) {
    params.onEnd();
    return () => {};
  }

  const textToSpeak = sliceWords.map((w) => w.text).join(" ");
  const offsets = buildWordCharOffsets(sliceWords);
  const utterance = new SpeechSynthesisUtterance(textToSpeak);
  utterance.lang = params.language === "pt-BR" ? "pt-BR" : "en-US";
  const chosenVoice = pickVoiceForProfile(params.language, params.voiceProfile);
  if (chosenVoice) {
    utterance.voice = chosenVoice;
  }
  utterance.pitch = Math.max(0.5, Math.min(2, params.voiceProfile.pitch));
  utterance.rate = Math.max(0.5, Math.min(2, params.voiceProfile.rate * params.playbackRate));

  let cancelled = false;

  utterance.onboundary = (event) => {
    if (cancelled) return;
    if (event.name === "word" || typeof event.charIndex === "number") {
      const localIdx = mapCharIndexToWordIndex(offsets, event.charIndex);
      if (localIdx >= 0 && sliceWords[localIdx]) {
        params.onWordBoundary(sliceWords[localIdx].globalIndex);
      }
    }
  };

  utterance.onend = () => {
    if (!cancelled) params.onEnd();
  };

  utterance.onerror = () => {
    if (!cancelled) params.onError();
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);

  return () => {
    cancelled = true;
    window.speechSynthesis.cancel();
  };
}

/**
 * Bring-Your-Own-Key adapter for OpenAI-compatible /v1/audio/speech endpoints
 * (supports OpenAI TTS, Kokoro-FastAPI, Piper-HTTP, LocalAI, etc.).
 */
export async function fetchOpenAiCompatibleAudio(
  text: string,
  config: ByokConfig,
): Promise<Blob> {
  const baseUrl = config.baseUrl.replace(/\/+$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  const response = await fetch(`${baseUrl}/v1/audio/speech`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: config.model || "gpt-4o-mini-tts",
      input: text,
      voice: config.voiceId || "alloy",
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    throw new Error(`TTS endpoint returned HTTP ${response.status}`);
  }
  return response.blob();
}

interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

/**
 * Convert ElevenLabs character-level alignment into WordToken[] timestamps.
 */
export function alignmentToWordTokens(
  text: string,
  alignment: ElevenLabsAlignment,
  segmentId: string,
  startGlobalIndex = 0,
): WordToken[] {
  const tokens: WordToken[] = [];
  let currentWord = "";
  let wordStartMs: number | null = null;
  let wordEndMs = 0;
  let globalIndex = startGlobalIndex;

  const limit = Math.min(text.length, alignment.characters.length);
  for (let i = 0; i < limit; i += 1) {
    const ch = alignment.characters[i];
    const sMs = Math.round((alignment.character_start_times_seconds[i] ?? 0) * 1000);
    const eMs = Math.round((alignment.character_end_times_seconds[i] ?? 0) * 1000);

    if (/\s/.test(ch)) {
      if (currentWord.length > 0 && wordStartMs !== null) {
        tokens.push({
          id: `${segmentId}-w${globalIndex}`,
          text: currentWord,
          startMs: wordStartMs,
          endMs: Math.max(wordStartMs + 40, wordEndMs),
          segmentId,
          globalIndex,
        });
        globalIndex += 1;
        currentWord = "";
        wordStartMs = null;
      }
    } else {
      if (wordStartMs === null) wordStartMs = sMs;
      currentWord += ch;
      wordEndMs = eMs;
    }
  }

  if (currentWord.length > 0 && wordStartMs !== null) {
    tokens.push({
      id: `${segmentId}-w${globalIndex}`,
      text: currentWord,
      startMs: wordStartMs,
      endMs: Math.max(wordStartMs + 40, wordEndMs),
      segmentId,
      globalIndex,
    });
  }

  return tokens;
}

export async function fetchElevenLabsWithTimestamps(
  text: string,
  config: ByokConfig,
  segmentId: string,
): Promise<{ audioBlob: Blob; words: WordToken[] }> {
  const voiceId = config.voiceId || "21m00Tcm4TlvDq8ikWAM";
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": config.apiKey.trim(),
      },
      body: JSON.stringify({
        text,
        model_id: config.model || "eleven_multilingual_v2",
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`ElevenLabs returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    audio_base64: string;
    alignment: ElevenLabsAlignment;
  };
  const binary = atob(payload.audio_base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const audioBlob = new Blob([bytes], { type: "audio/mpeg" });
  const words = alignmentToWordTokens(text, payload.alignment, segmentId, 0);
  return { audioBlob, words };
}
