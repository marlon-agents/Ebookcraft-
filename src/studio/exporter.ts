import { synthesizeAlignedDemoWav } from "../audio/sfxMixer";
import type { BookChapter, BookRecord, VoiceProfile } from "../audio/types";

function formatVttTime(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  const hours = Math.floor(safe / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1000);
  const millis = safe % 1000;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${millis.toString().padStart(3, "0")}`;
}

function formatSrtTime(ms: number): string {
  return formatVttTime(ms).replace(".", ",");
}

export function exportChapterWebVtt(chapter: BookChapter): string {
  const lines: string[] = ["WEBVTT", ""];
  for (const seg of chapter.segments) {
    if (seg.words.length === 0) continue;
    const start = seg.words[0].startMs;
    const end = seg.words[seg.words.length - 1].endMs;
    lines.push(`${formatVttTime(start)} --> ${formatVttTime(end)}`);
    lines.push(`<v ${seg.speaker}>${seg.text}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function exportChapterSrt(chapter: BookChapter): string {
  const lines: string[] = [];
  let cueNumber = 1;
  for (const seg of chapter.segments) {
    if (seg.words.length === 0) continue;
    const start = seg.words[0].startMs;
    const end = seg.words[seg.words.length - 1].endMs;
    lines.push(String(cueNumber));
    lines.push(`${formatSrtTime(start)} --> ${formatSrtTime(end)}`);
    lines.push(`[${seg.speaker}] ${seg.text}`);
    lines.push("");
    cueNumber += 1;
  }
  return lines.join("\n");
}

export function exportProjectJson(book: BookRecord): string {
  return JSON.stringify(
    {
      format: "ebookcraft-project/v1",
      exportedAt: new Date().toISOString(),
      book,
    },
    null,
    2,
  );
}

export function exportChapterWav(chapter: BookChapter, cast: readonly VoiceProfile[]): Blob {
  const profileById = new Map(cast.map((v) => [v.id, v]));
  const voiceBySegId = new Map<string, VoiceProfile>();
  for (const seg of chapter.segments) {
    const profile = profileById.get(seg.voiceId);
    if (profile) voiceBySegId.set(seg.id, profile);
  }
  return synthesizeAlignedDemoWav(chapter.words, chapter.totalDurationMs, voiceBySegId);
}

export function triggerBlobDownload(blobOrText: Blob | string, filename: string, mime = "text/plain") {
  const blob =
    typeof blobOrText === "string" ? new Blob([blobOrText], { type: mime }) : blobOrText;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
