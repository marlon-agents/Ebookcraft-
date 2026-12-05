import type { SfxCue, SpeechSegment, WordToken } from "./types";

/**
 * Binary-search word index for a playback timestamp in milliseconds.
 * Returns -1 when before the first word, or the active / most recent word index.
 */
export function findActiveWordIndex(words: readonly WordToken[], currentMs: number): number {
  if (words.length === 0 || currentMs < 0) {
    return -1;
  }
  if (currentMs < words[0].startMs) {
    return 0;
  }
  const last = words[words.length - 1];
  if (currentMs >= last.endMs) {
    return words.length - 1;
  }

  let low = 0;
  let high = words.length - 1;
  let best = 0;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const token = words[mid];
    if (currentMs >= token.startMs && currentMs < token.endMs) {
      return mid;
    }
    if (currentMs >= token.startMs) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return best;
}

/**
 * Resolve seek target timestamp in milliseconds from a clicked word index.
 */
export function getSeekMsForWord(words: readonly WordToken[], wordIndex: number): number {
  if (words.length === 0) return 0;
  const clamped = Math.max(0, Math.min(wordIndex, words.length - 1));
  return words[clamped].startMs;
}

/**
 * Build timed word tokens deterministically from raw text segments.
 * Longer words and punctuation receive natural pause weighting so playback cadence feels realistic.
 */
export function buildTimedSegments(
  rawSegments: Array<{
    id: string;
    speaker: string;
    voiceId: string;
    text: string;
    sfxCues?: SfxCue[];
  }>,
  wordsPerMinute = 155,
): { segments: SpeechSegment[]; words: WordToken[]; totalDurationMs: number } {
  const baseWordMs = Math.round(60_000 / wordsPerMinute);
  const allWords: WordToken[] = [];
  const segments: SpeechSegment[] = [];
  let cursorMs = 0;
  let globalIndex = 0;

  for (const raw of rawSegments) {
    const tokens = raw.text
      .trim()
      .split(/\s+/)
      .filter((token) => token.length > 0);
    const segmentWords: WordToken[] = [];

    for (const text of tokens) {
      const cleanLen = text.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, "").length;
      const lengthFactor = Math.max(0.72, Math.min(1.55, 0.65 + cleanLen * 0.08));
      const hasMajorPause = /[.!?…]["”’]?$/.test(text);
      const hasMinorPause = /[,;:—]["”’]?$/.test(text);
      const pauseMs = hasMajorPause ? 240 : hasMinorPause ? 115 : 25;
      const durationMs = Math.round(baseWordMs * lengthFactor) + pauseMs;

      const wordToken: WordToken = {
        id: `${raw.id}-w${globalIndex}`,
        text,
        startMs: cursorMs,
        endMs: cursorMs + durationMs,
        segmentId: raw.id,
        globalIndex,
      };
      cursorMs += durationMs;
      globalIndex += 1;
      segmentWords.push(wordToken);
      allWords.push(wordToken);
    }

    // Brief speaker breath gap between segments
    cursorMs += 180;

    segments.push({
      id: raw.id,
      speaker: raw.speaker,
      voiceId: raw.voiceId,
      text: raw.text,
      sfxCues: raw.sfxCues ?? [],
      words: segmentWords,
    });
  }

  return {
    segments,
    words: allWords,
    totalDurationMs: cursorMs,
  };
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
