import React, { useState } from "react";
import {
  BookOpen,
  Download,
  FileText,
  Music,
  Upload,
  Users,
  Volume2,
} from "lucide-react";
import { formatDurationMs } from "../../audio/syncEngine";
import type { BookRecord, SfxKind, VoiceProfile } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";
import { segmentChapterIntoAudiobook } from "../../studio/dialogueSegmenter";
import { parseEbookInput } from "../../studio/ebookParser";
import {
  exportChapterSrt,
  exportChapterWav,
  exportChapterWebVtt,
  exportProjectJson,
  triggerBlobDownload,
} from "../../studio/exporter";

interface CraftStudioPageProps {
  initialBook?: BookRecord | null;
  onSendToReader: (book: BookRecord) => void;
  onTriggerSfx: (kind: SfxKind) => void;
}

const SAMPLE_PROSE = `# The War of the Worlds

## Chapter II: The Falling Star

Then came the night of the first falling star. It was seen early in the morning, rushing over Winchester eastward, a line of flame high in the atmosphere.

The early morning was wonderfully still, and the sun, just clearing the pine trees towards Weybridge, was already warm. He did not remember hearing any birds that morning, there was certainly no breeze stirring, and the only sounds were the faint movements from within the cindery cylinder.

"Good heavens!" said Ogilvy. "There's a man in it—men in it! Half roasted to death! Trying to escape!"

That sobered him a little; and when he saw Henderson, the London journalist, in his garden, he called over the palings and made himself understood.

"Henderson," he called, "you saw that shooting star last night?"

"Well?" said Henderson.

"It's out on Horsell Common now."

"Good Lord!" said Henderson. "Fallen meteorite! That's good."

"But it's something more than a meteorite. It's a cylinder—an artificial cylinder, man! And there's something inside."`;

export const CraftStudioPage: React.FC<CraftStudioPageProps> = ({
  initialBook,
  onSendToReader,
  onTriggerSfx,
}) => {
  const { t, language } = useI18n();
  const [title, setTitle] = useState(initialBook?.title ?? "The War of the Worlds");
  const [author, setAuthor] = useState(initialBook?.author ?? "H. G. Wells");
  const [rawText, setRawText] = useState(() => {
    if (initialBook && initialBook.chapters[0]) {
      return initialBook.chapters[0].segments.map((s) => s.text).join("\n\n");
    }
    return SAMPLE_PROSE;
  });
  const [statusError, setStatusError] = useState<string | null>(null);
  const [craftedBook, setCraftedBook] = useState<BookRecord | null>(initialBook ?? null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const compileChaptersToBook = (
    bookTitle: string,
    bookAuthor: string,
    chaptersInput: Array<{ id: string; title: string; text: string }>,
  ) => {
    let accumulatedCast: VoiceProfile[] = [];
    const builtChapters = chaptersInput.map((ch) => {
      const res = segmentChapterIntoAudiobook({
        chapterId: ch.id,
        chapterTitle: ch.title,
        rawText: ch.text,
        existingCast: accumulatedCast,
      });
      accumulatedCast = res.cast;
      return res.chapter;
    });

    const isDefaultSample = bookTitle === "The War of the Worlds" && bookAuthor === "H. G. Wells";
    const newBook: BookRecord = {
      id: `studio-${Date.now()}`,
      title: bookTitle,
      author: bookAuthor,
      year: initialBook?.year ?? (isDefaultSample ? 1898 : new Date().getFullYear()),
      language,
      genre: isDefaultSample ? "Science fiction" : "Studio Edition",
      license: isDefaultSample ? "Public Domain" : "User Manuscript",
      synopsis: `Converted in Ebookcraft Studio (${builtChapters.length} chapter${builtChapters.length > 1 ? "s" : ""}).`,
      spineColor: "#284B63",
      spineAccent: "#FFD66F",
      coverPalette: ["#142838", "#2E5B75", "#FFD66F"],
      cast: accumulatedCast,
      chapters: builtChapters,
      stickers: accumulatedCast.map((v) => ({
        voiceId: v.id,
        label: v.name,
        line: v.sampleLine,
        sfx: v.role === "character" ? "chime" : "page-turn",
      })),
    };

    setCraftedBook(newBook);
    setActiveChapterIdx(0);
    setStatusError(null);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setStatusError(null);
      const parsed = await parseEbookInput(file);
      setTitle(parsed.title);
      setAuthor(parsed.author);
      setRawText(parsed.chapters.map((c) => `## ${c.title}\n\n${c.text}`).join("\n\n"));
      compileChaptersToBook(parsed.title, parsed.author, parsed.chapters);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Failed to parse manuscript");
    }
  };

  const handleParseText = async () => {
    try {
      setStatusError(null);
      const parsed = await parseEbookInput({
        name: `${title || "manuscript"}.md`,
        rawText,
      });
      const resolvedTitle = title.trim() || parsed.title;
      compileChaptersToBook(resolvedTitle, author.trim() || "Author", parsed.chapters);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Failed to parse text");
    }
  };

  const handleReassignSegmentVoice = (segmentId: string, nextVoiceId: string) => {
    if (!craftedBook) return;
    const nextVoice = craftedBook.cast.find((v) => v.id === nextVoiceId);
    if (!nextVoice) return;

    const updatedChapters = craftedBook.chapters.map((ch, idx) => {
      if (idx !== activeChapterIdx) return ch;
      return {
        ...ch,
        segments: ch.segments.map((seg) =>
          seg.id === segmentId
            ? { ...seg, voiceId: nextVoice.id, speaker: nextVoice.name }
            : seg,
        ),
      };
    });
    setCraftedBook({ ...craftedBook, chapters: updatedChapters });
  };

  const activeChapter = craftedBook?.chapters[activeChapterIdx] ?? null;

  return (
    <section className="container" style={{ paddingTop: "36px" }}>
      <div style={{ maxWidth: "780px", marginBottom: "28px" }}>
        <h1
          style={{
            margin: "0 0 8px",
            fontFamily: "var(--font-display)",
            fontSize: "2.3rem",
            fontWeight: 500,
          }}
        >
          {t.studioTitle}
        </h1>
        <p style={{ margin: 0, color: "var(--ink-secondary)", fontSize: "1rem" }}>
          {t.studioSubtitle}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
          alignItems: "start",
        }}
      >
        {/* Step 1: Import EPUB / PDF / TXT / MD */}
        <div
          className="paper-surface"
          style={{
            borderRadius: "18px",
            border: "1px solid var(--border-paper)",
            padding: "24px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <FileText size={18} color="#B4691E" />
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
              {t.studioStep1}
            </h2>
          </div>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "20px",
              borderRadius: "12px",
              border: "2px dashed rgba(26, 29, 35, 0.22)",
              background: "rgba(255, 255, 255, 0.55)",
              textAlign: "center",
              cursor: "pointer",
              marginBottom: "16px",
            }}
          >
            <Upload size={22} color="#B4691E" />
            <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{t.studioDropHint}</span>
            <input
              type="file"
              accept=".epub,.pdf,.md,.markdown,.txt"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
            <input
              type="text"
              aria-label="Book title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Book title"
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-paper)",
                background: "#FFFFFF",
              }}
            />
            <input
              type="text"
              aria-label="Author name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author"
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-paper)",
                background: "#FFFFFF",
              }}
            />
          </div>

          <textarea
            aria-label="Manuscript text"
            rows={10}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={t.studioPastePlaceholder}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid var(--border-paper)",
              background: "#FFFFFF",
              fontFamily: "var(--font-mono)",
              fontSize: "0.84rem",
              resize: "vertical",
              marginBottom: "12px",
            }}
          />

          {statusError && (
            <p
              role="alert"
              style={{
                margin: "0 0 12px",
                color: "#9B2C2C",
                fontSize: "0.86rem",
                fontWeight: 600,
              }}
            >
              {statusError}
            </p>
          )}

          <button
            type="button"
            className="pill-btn pill-btn--primary"
            onClick={handleParseText}
            style={{ width: "100%", justifyContent: "center" }}
          >
            <span>{t.studioParseBtn}</span>
          </button>
        </div>

        {/* Step 2 & 3: Cast segmentation, preview & export */}
        <div
          className="paper-surface"
          style={{
            borderRadius: "18px",
            border: "1px solid var(--border-paper)",
            padding: "24px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <Users size={18} color="#B4691E" />
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
              {t.studioStep2}
            </h2>
          </div>

          {!craftedBook || !activeChapter ? (
            <p style={{ color: "var(--ink-secondary)", fontSize: "0.94rem" }}>
              Parse a manuscript or drop an EPUB file on the left to inspect dialogue attribution,
              detected character voices, SFX cues, and open exports.
            </p>
          ) : (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginBottom: "14px",
                }}
              >
                <select
                  aria-label="Select parsed chapter"
                  value={activeChapterIdx}
                  onChange={(e) => setActiveChapterIdx(Number(e.target.value))}
                  className="pill-btn"
                  style={{ fontSize: "0.84rem" }}
                >
                  {craftedBook.chapters.map((ch, idx) => (
                    <option key={ch.id} value={idx}>
                      {ch.title} ({formatDurationMs(ch.totalDurationMs)})
                    </option>
                  ))}
                </select>

                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.78rem",
                    color: "var(--ink-muted)",
                  }}
                >
                  {craftedBook.cast.length} voices · {activeChapter.words.length} words
                </span>
              </div>

              <div
                style={{
                  maxHeight: "300px",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  marginBottom: "18px",
                  paddingRight: "4px",
                }}
              >
                {activeChapter.segments.map((seg) => (
                  <div
                    key={seg.id}
                    style={{
                      border: "1px solid var(--border-paper)",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      background: "rgba(255,255,255,0.7)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "6px",
                        flexWrap: "wrap",
                      }}
                    >
                      <label style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                        {t.studioAssignVoice}:{" "}
                        <select
                          aria-label={`Voice for ${seg.id}`}
                          value={seg.voiceId}
                          onChange={(e) => handleReassignSegmentVoice(seg.id, e.target.value)}
                          style={{
                            borderRadius: "6px",
                            border: "1px solid var(--border-paper)",
                            padding: "2px 6px",
                            marginLeft: "4px",
                          }}
                        >
                          {craftedBook.cast.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name} ({v.timbre})
                            </option>
                          ))}
                        </select>
                      </label>

                      {seg.sfxCues.map((cue, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onTriggerSfx(cue.type)}
                          className="pill-btn"
                          style={{ fontSize: "0.72rem", padding: "2px 8px" }}
                        >
                          <Volume2 size={11} />
                          <span>{cue.label}</span>
                        </button>
                      ))}
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontFamily: "var(--font-book)",
                        fontSize: "0.95rem",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {seg.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Step 3: Preview & Open Exports */}
              <div
                style={{
                  borderTop: "1px solid var(--border-paper)",
                  paddingTop: "16px",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 12px",
                    fontFamily: "var(--font-display)",
                    fontSize: "1.15rem",
                  }}
                >
                  {t.studioStep3}
                </h3>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <button
                    type="button"
                    className="pill-btn pill-btn--primary"
                    onClick={() => onSendToReader(craftedBook)}
                  >
                    <BookOpen size={15} />
                    <span>{t.studioPreviewReader}</span>
                  </button>

                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() =>
                      triggerBlobDownload(
                        exportProjectJson(craftedBook),
                        `${craftedBook.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ebookcraft.json`,
                        "application/json",
                      )
                    }
                  >
                    <Download size={15} />
                    <span>{t.studioExportJson}</span>
                  </button>

                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() =>
                      triggerBlobDownload(
                        exportChapterWebVtt(activeChapter),
                        `${activeChapter.id}.vtt`,
                        "text/vtt",
                      )
                    }
                  >
                    <Download size={15} />
                    <span>{t.studioExportVtt}</span>
                  </button>

                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() =>
                      triggerBlobDownload(
                        exportChapterSrt(activeChapter),
                        `${activeChapter.id}.srt`,
                        "application/x-subrip",
                      )
                    }
                  >
                    <Download size={15} />
                    <span>{t.studioExportSrt}</span>
                  </button>

                  <button
                    type="button"
                    className="pill-btn pill-btn--dark"
                    onClick={() => {
                      const wav = exportChapterWav(activeChapter, craftedBook.cast);
                      triggerBlobDownload(wav, `${activeChapter.id}.wav`);
                    }}
                  >
                    <Music size={15} />
                    <span>{t.studioExportWav}</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
