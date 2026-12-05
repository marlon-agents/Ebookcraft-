import { describe, expect, it } from "vitest";
import { segmentChapterIntoAudiobook } from "../dialogueSegmenter";

describe("dialogueSegmenter", () => {
  it("separates narrator prose from attributed character dialogue and infers SFX", () => {
    const text = [
      "Rain pattered on the slate roof as footsteps echoed outside.",
      '"Have you found the key yet?" asked Sherlock.',
      '"Not yet, my friend," replied Watson.',
    ].join("\n\n");

    const { chapter, cast } = segmentChapterIntoAudiobook({
      chapterId: "ch-test",
      chapterTitle: "The Rainy Night",
      rawText: text,
    });

    expect(cast.map((v) => v.name)).toContain("Narrator");
    expect(cast.map((v) => v.name)).toContain("Sherlock");
    expect(cast.map((v) => v.name)).toContain("Watson");

    expect(chapter.segments[0].speaker).toBe("Narrator");
    expect(chapter.segments[0].sfxCues[0]?.type).toBe("rain");

    const sherlockSeg = chapter.segments.find((s) => s.speaker === "Sherlock");
    const watsonSeg = chapter.segments.find((s) => s.speaker === "Watson");
    expect(sherlockSeg?.text).toContain("Have you found the key yet?");
    expect(watsonSeg?.text).toContain("Not yet, my friend,");
  });

  it("supports Portuguese em-dash dialogue attribution", () => {
    const text = "— Onde está o relógio? perguntou Capitu.";
    const { chapter, cast } = segmentChapterIntoAudiobook({
      chapterId: "ch-pt",
      chapterTitle: "Capítulo I",
      rawText: text,
    });

    expect(cast.some((v) => v.name === "Capitu")).toBe(true);
    expect(chapter.segments[0].speaker).toBe("Capitu");
  });
});
