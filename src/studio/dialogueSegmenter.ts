import { buildTimedSegments } from "../audio/syncEngine";
import type {
  BookChapter,
  SfxCue,
  SfxKind,
  VoiceProfile,
  VoiceTimbre,
} from "../audio/types";

const TIMBRE_CYCLE: VoiceTimbre[] = [
  "bright-tenor",
  "crisp-alto",
  "deep-bass",
  "warm-baritone",
];

const COLOR_CYCLE = ["#2B6CB0", "#B83280", "#2F855A", "#B7791F", "#6B46C1"];

const SFX_KEYWORDS: Array<{ pattern: RegExp; kind: SfxKind; label: string }> = [
  { pattern: /\b(rain|storm|drizzle|chuva|tempestade|lluvia)\b/i, kind: "rain", label: "Rain" },
  {
    pattern: /\b(footsteps|steps|walked|corridor|passos|pasos)\b/i,
    kind: "footsteps",
    label: "Footsteps",
  },
  { pattern: /\b(door|knock|creak|porta|puerta)\b/i, kind: "door-creak", label: "Door creak" },
  {
    pattern: /\b(sea|ocean|harbor|harbour|waves|ship|mar|ondas|olas)\b/i,
    kind: "harbor-waves",
    label: "Harbor waves",
  },
  {
    pattern: /\b(bell|clock|chime|midnight|sino|reloj|campana)\b/i,
    kind: "chime",
    label: "Bell chime",
  },
];

function inferSfxCues(text: string): SfxCue[] {
  const cues: SfxCue[] = [];
  for (const rule of SFX_KEYWORDS) {
    if (rule.pattern.test(text)) {
      cues.push({ type: rule.kind, atWordIndex: 0, label: rule.label });
      break;
    }
  }
  return cues;
}

function detectSpeakerAttribution(sentence: string): string | null {
  const honorific = "(?:(?:Dr|Mr|Mrs|Miss|Ms)\\.?\\s+)?";
  const patterns = [
    new RegExp(
      `(?:said|asked|replied|whispered|cried|answered|murmured|exclaimed|called)\\s+${honorific}([A-Z][a-zA-Z'-]{1,20})`,
    ),
    /([A-Z][a-zA-Z'-]{1,20})\s+(?:said|asked|replied|whispered|cried|answered|murmured|exclaimed)/,
    /(?:disse|perguntou|respondeu|murmurou|gritou)\s+([A-ZÀ-Ú][a-zA-ZÀ-ú'-]{1,20})/,
    /(?:dijo|preguntó|respondió)\s+([A-ZÁ-Ú][a-zA-Zá-ú'-]{1,20})/,
  ];
  for (const pat of patterns) {
    const match = sentence.match(pat);
    if (match?.[1]) {
      const candidate = match[1];
      if (!["The", "And", "But", "Then", "She", "He", "They"].includes(candidate)) {
        return candidate;
      }
    }
  }
  return null;
}

export function createDefaultNarratorVoice(): VoiceProfile {
  return {
    id: "narrator",
    name: "Narrator",
    role: "narrator",
    pitch: 1.0,
    rate: 1.0,
    timbre: "warm-baritone",
    description: "Primary narrative voice",
    sampleLine: "Chapter I.",
    accentColor: "#B4691E",
  };
}

/**
 * Segment raw chapter text into Narrator and Character dialogue turns,
 * discover character voices automatically, infer ambient SFX cues, and compute word timestamps.
 */
export function segmentChapterIntoAudiobook(params: {
  chapterId: string;
  chapterTitle: string;
  rawText: string;
  existingCast?: VoiceProfile[];
  wordsPerMinute?: number;
}): { chapter: BookChapter; cast: VoiceProfile[] } {
  const castMap = new Map<string, VoiceProfile>();
  if (params.existingCast && params.existingCast.length > 0) {
    for (const voice of params.existingCast) {
      castMap.set(voice.id, voice);
    }
  }
  if (!castMap.has("narrator")) {
    castMap.set("narrator", createDefaultNarratorVoice());
  }

  let charCounter = Math.max(0, castMap.size - 1);
  const ensureCharacterVoice = (speakerName: string): VoiceProfile => {
    const id = `char-${speakerName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const existing = castMap.get(id);
    if (existing) return existing;

    const timbre = TIMBRE_CYCLE[charCounter % TIMBRE_CYCLE.length];
    const pitchOffsets: Record<VoiceTimbre, number> = {
      "bright-tenor": 1.12,
      "crisp-alto": 1.24,
      "deep-bass": 0.82,
      "warm-baritone": 0.94,
      neutral: 1.0,
    };
    const profile: VoiceProfile = {
      id,
      name: speakerName,
      role: "character",
      pitch: pitchOffsets[timbre],
      rate: 1.02,
      timbre,
      description: `Detected dialogue voice for ${speakerName}`,
      sampleLine: `${speakerName} speaking.`,
      accentColor: COLOR_CYCLE[charCounter % COLOR_CYCLE.length],
    };
    charCounter += 1;
    castMap.set(id, profile);
    return profile;
  };

  const paragraphs = params.rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const rawSegments: Array<{
    id: string;
    speaker: string;
    voiceId: string;
    text: string;
    sfxCues: SfxCue[];
  }> = [];

  let lastCharacterSpeaker = "Character 1";
  let segCounter = 1;

  for (const para of paragraphs) {
    // Handle Portuguese/French em-dash dialogue paragraphs (— ...)
    if (/^[—–-]\s+/.test(para)) {
      const attributed = detectSpeakerAttribution(para) ?? lastCharacterSpeaker;
      lastCharacterSpeaker = attributed;
      const profile = ensureCharacterVoice(attributed);
      rawSegments.push({
        id: `${params.chapterId}-seg-${segCounter}`,
        speaker: profile.name,
        voiceId: profile.id,
        text: para,
        sfxCues: inferSfxCues(para),
      });
      segCounter += 1;
      continue;
    }

    // Split quoted dialogue spans inside a paragraph
    const parts = para.split(/(["“«][^"”»]{3,}["”»])/g).filter((s) => s.trim().length > 0);
    const paraSpeaker = detectSpeakerAttribution(para);
    if (paraSpeaker) lastCharacterSpeaker = paraSpeaker;

    for (const part of parts) {
      const trimmed = part.trim();
      const isQuoted = /^["“«]/.test(trimmed);
      if (isQuoted) {
        const speakerName = paraSpeaker ?? lastCharacterSpeaker;
        const profile = ensureCharacterVoice(speakerName);
        rawSegments.push({
          id: `${params.chapterId}-seg-${segCounter}`,
          speaker: profile.name,
          voiceId: profile.id,
          text: trimmed,
          sfxCues: inferSfxCues(trimmed),
        });
      } else {
        rawSegments.push({
          id: `${params.chapterId}-seg-${segCounter}`,
          speaker: "Narrator",
          voiceId: "narrator",
          text: trimmed,
          sfxCues: inferSfxCues(trimmed),
        });
      }
      segCounter += 1;
    }
  }

  const timed = buildTimedSegments(rawSegments, params.wordsPerMinute ?? 155);

  return {
    chapter: {
      id: params.chapterId,
      title: params.chapterTitle,
      segments: timed.segments,
      words: timed.words,
      totalDurationMs: timed.totalDurationMs,
    },
    cast: Array.from(castMap.values()),
  };
}
