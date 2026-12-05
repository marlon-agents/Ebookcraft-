import { describe, expect, it } from "vitest";
import { PUBLIC_DOMAIN_BOOKS } from "../../data/publicDomainBooks";
import {
  exportChapterSrt,
  exportChapterWav,
  exportChapterWebVtt,
  exportProjectJson,
} from "../exporter";

describe("exporter", () => {
  const sampleBook = PUBLIC_DOMAIN_BOOKS[0];
  const sampleChapter = sampleBook.chapters[0];

  it("exports valid WebVTT and SRT subtitles with speaker cues", () => {
    const vtt = exportChapterWebVtt(sampleChapter);
    expect(vtt.startsWith("WEBVTT")).toBe(true);
    expect(vtt).toContain("-->");
    expect(vtt).toContain("<v Sherlock Holmes>");

    const srt = exportChapterSrt(sampleChapter);
    expect(srt).toMatch(/^1\n\d{2}:\d{2}:\d{2},\d{3} -->/);
    expect(srt).toContain("[Sherlock Holmes]");
  });

  it("exports structured Ebookcraft JSON bundle", () => {
    const json = exportProjectJson(sampleBook);
    const parsed = JSON.parse(json) as { format: string; book: { id: string } };
    expect(parsed.format).toBe("ebookcraft-project/v1");
    expect(parsed.book.id).toBe(sampleBook.id);
  });

  it("synthesizes a valid RIFF/WAVE PCM16 audio blob", async () => {
    const wav = exportChapterWav(sampleChapter, sampleBook.cast);
    expect(wav.type).toBe("audio/wav");
    expect(wav.size).toBeGreaterThan(44);

    const bytes = await new Promise<Uint8Array>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(wav);
    });

    const riff = String.fromCharCode(...bytes.slice(0, 4));
    const wave = String.fromCharCode(...bytes.slice(8, 12));
    expect(riff).toBe("RIFF");
    expect(wave).toBe("WAVE");
  });
});
