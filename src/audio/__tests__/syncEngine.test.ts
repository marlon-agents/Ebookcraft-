import { describe, expect, it } from "vitest";
import {
  buildTimedSegments,
  findActiveWordIndex,
  formatDurationMs,
  getSeekMsForWord,
} from "../syncEngine";

describe("syncEngine", () => {
  it("builds deterministic timed word tokens across segments", () => {
    const result = buildTimedSegments([
      { id: "s1", speaker: "Narrator", voiceId: "narrator", text: "Hello, world." },
      { id: "s2", speaker: "Holmes", voiceId: "holmes", text: "Observe closely!" },
    ]);

    expect(result.segments).toHaveLength(2);
    expect(result.words).toHaveLength(4);
    expect(result.words.map((w) => w.text)).toEqual(["Hello,", "world.", "Observe", "closely!"]);
    expect(result.words[0].startMs).toBe(0);
    expect(result.words[1].startMs).toBe(result.words[0].endMs);
    expect(result.words[2].startMs).toBeGreaterThan(result.words[1].endMs);
    expect(result.totalDurationMs).toBeGreaterThan(result.words[3].endMs);
  });

  it("finds active word index with O(log n) binary search", () => {
    const { words, totalDurationMs } = buildTimedSegments([
      {
        id: "s1",
        speaker: "Narrator",
        voiceId: "narrator",
        text: "One two three four five six seven",
      },
    ]);

    expect(findActiveWordIndex([], 100)).toBe(-1);
    expect(findActiveWordIndex(words, -5)).toBe(-1);
    expect(findActiveWordIndex(words, 0)).toBe(0);

    const midWord = words[4];
    const midTime = Math.floor((midWord.startMs + midWord.endMs) / 2);
    expect(findActiveWordIndex(words, midTime)).toBe(4);
    expect(findActiveWordIndex(words, totalDurationMs + 500)).toBe(words.length - 1);
  });

  it("resolves seek timestamp for clicked words and formats duration", () => {
    const { words } = buildTimedSegments([
      { id: "s1", speaker: "Narrator", voiceId: "narrator", text: "Alpha beta gamma" },
    ]);

    expect(getSeekMsForWord(words, 0)).toBe(0);
    expect(getSeekMsForWord(words, 2)).toBe(words[2].startMs);
    expect(getSeekMsForWord(words, 999)).toBe(words[2].startMs);
    expect(formatDurationMs(65_000)).toBe("1:05");
  });
});
