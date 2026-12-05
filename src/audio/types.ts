export type SfxKind =
  | "rain"
  | "footsteps"
  | "door-creak"
  | "harbor-waves"
  | "page-turn"
  | "chime";

export type VoiceTimbre =
  | "warm-baritone"
  | "bright-tenor"
  | "crisp-alto"
  | "deep-bass"
  | "neutral";

export type LanguageCode = "en" | "pt-BR" | "es" | "fr";

export interface WordToken {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
  segmentId: string;
  globalIndex: number;
}

export interface VoiceProfile {
  id: string;
  name: string;
  role: "narrator" | "character";
  pitch: number;
  rate: number;
  timbre: VoiceTimbre;
  description: string;
  sampleLine: string;
  accentColor: string;
  externalVoiceId?: string;
}

export interface SfxCue {
  type: SfxKind;
  atWordIndex: number;
  label: string;
}

export interface SpeechSegment {
  id: string;
  speaker: string;
  voiceId: string;
  text: string;
  sfxCues: SfxCue[];
  words: WordToken[];
}

export interface BookChapter {
  id: string;
  title: string;
  segments: SpeechSegment[];
  words: WordToken[];
  totalDurationMs: number;
}

export interface VoiceStickerSample {
  voiceId: string;
  label: string;
  line: string;
  sfx?: SfxKind;
}

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  year: number;
  language: LanguageCode;
  genre: string;
  license: string;
  synopsis: string;
  spineColor: string;
  spineAccent: string;
  coverPalette: [string, string, string];
  cast: VoiceProfile[];
  chapters: BookChapter[];
  stickers: VoiceStickerSample[];
}

export type TtsMode =
  | "kokoro-neural"
  | "web-speech"
  | "demo-synth"
  | "byok-openai"
  | "byok-elevenlabs";

export interface ByokConfig {
  mode: TtsMode;
  apiKey: string;
  baseUrl: string;
  model: string;
  voiceId: string;
}
