import React from "react";
import { Pause, PenTool, Play, Sliders, Volume2 } from "lucide-react";
import { formatDurationMs } from "../../audio/syncEngine";
import type { BookChapter, BookRecord, SfxKind, TtsMode } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";
import { CoverArtwork } from "../CoverArtwork";
import { WaveformCanvas } from "./WaveformCanvas";

interface OpenBookSpreadProps {
  book: BookRecord;
  chapter: BookChapter;
  chapterIndex?: number;
  isPlaying: boolean;
  currentMs: number;
  activeWordIndex: number;
  playbackRate: number;
  ttsMode: TtsMode;
  onTogglePlay: () => void;
  onSeekMs: (ms: number) => void;
  onWordClick: (globalWordIndex: number) => void;
  onPlaybackRateChange: (rate: number) => void;
  onTtsModeChange: (mode: TtsMode) => void;
  onTriggerSfx: (kind: SfxKind) => void;
  onRemixInStudio: () => void;
  onSelectChapter?: (index: number) => void;
}

export const OpenBookSpread: React.FC<OpenBookSpreadProps> = ({
  book,
  chapter,
  chapterIndex = 0,
  isPlaying,
  currentMs,
  activeWordIndex,
  playbackRate,
  ttsMode,
  onTogglePlay,
  onSeekMs,
  onWordClick,
  onPlaybackRateChange,
  onTtsModeChange,
  onTriggerSfx,
  onRemixInStudio,
  onSelectChapter,
}) => {
  const { t } = useI18n();
  const totalMs = Math.max(1, chapter.totalDurationMs);
  const progress = Math.max(0, Math.min(1, currentMs / totalMs));

  const activeWord =
    activeWordIndex >= 0 && activeWordIndex < chapter.words.length
      ? chapter.words[activeWordIndex]
      : null;

  const activeSegment = activeWord
    ? chapter.segments.find((s) => s.id === activeWord.segmentId)
    : chapter.segments[0];

  const voiceColorMap = new Map(book.cast.map((v) => [v.id, v.accentColor]));

  return (
    <div
      className="paper-surface"
      style={{
        borderRadius: "14px",
        color: "var(--ink-primary)",
        boxShadow: "var(--shadow-book)",
        border: "1px solid rgba(255, 255, 255, 0.35)",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Left page: Cover, Waveform, Metadata */}
      <div
        style={{
          padding: "28px 28px 24px",
          borderRight: "1px solid var(--border-paper)",
          background:
            "linear-gradient(90deg, rgba(250,247,240,0) 88%, rgba(26,29,35,0.06) 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "18px",
        }}
      >
        <div>
          <CoverArtwork
            title={book.title}
            author={book.author}
            year={book.year}
            chapterLabel={chapter.title}
            palette={book.coverPalette}
            isPlaying={isPlaying}
          />

          <div style={{ marginTop: "18px" }}>
            <h2
              style={{
                margin: "0 0 4px",
                fontFamily: "var(--font-display)",
                fontSize: "1.65rem",
                lineHeight: 1.15,
                fontWeight: 600,
              }}
            >
              {book.title}
            </h2>
            <p
              style={{
                margin: "0 0 12px",
                fontFamily: "var(--font-book)",
                fontStyle: "italic",
                color: "var(--ink-secondary)",
                fontSize: "1.02rem",
              }}
            >
              {book.author} · {book.year}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "0.92rem",
                color: "var(--ink-secondary)",
                lineHeight: 1.55,
              }}
            >
              {book.synopsis}
            </p>
          </div>
        </div>

        <div>
          <div
            style={{
              padding: "10px 12px",
              borderRadius: "10px",
              background: "rgba(26, 29, 35, 0.04)",
              border: "1px solid var(--border-paper)",
              marginBottom: "14px",
            }}
          >
            <WaveformCanvas
              progress={progress}
              isPlaying={isPlaying}
              accentColor={book.coverPalette[2]}
            />
          </div>

          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "6px 14px",
              margin: "0 0 16px",
              fontSize: "0.84rem",
            }}
          >
            <dt style={{ color: "var(--ink-muted)", fontWeight: 500 }}>{t.readerGenre}:</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{book.genre}</dd>

            <dt style={{ color: "var(--ink-muted)", fontWeight: 500 }}>{t.readerLength}:</dt>
            <dd style={{ margin: 0, fontFamily: "var(--font-mono)" }}>
              {formatDurationMs(chapter.totalDurationMs)} ({chapter.words.length} words)
            </dd>

            <dt style={{ color: "var(--ink-muted)", fontWeight: 500 }}>
              {t.readerPerformance}:
            </dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>
              {t.readerFullCast} ({book.cast.length})
            </dd>
          </dl>

          <button
            type="button"
            className="pill-btn"
            onClick={onRemixInStudio}
            style={{ width: "100%", justifyContent: "center" }}
          >
            <PenTool size={15} />
            <span>{t.readerOpenInStudio}</span>
          </button>
        </div>
      </div>

      {/* Right page: Interactive word-synced text & audio transport */}
      <div
        style={{
          padding: "28px 28px 24px",
          background:
            "linear-gradient(270deg, rgba(250,247,240,0) 90%, rgba(26,29,35,0.05) 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "18px",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: "14px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.74rem",
                letterSpacing: "0.06em",
                fontWeight: 500,
                color: isPlaying ? "var(--accent-emerald)" : "var(--ink-muted)",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: isPlaying ? "var(--accent-emerald)" : "var(--accent-gold)",
                }}
              />
              {isPlaying
                ? t.readerPlaying
                : currentMs > 0
                  ? t.readerPaused
                  : t.readerReady}
            </span>

            {activeSegment && (
              <span
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: "999px",
                  background: "rgba(26, 29, 35, 0.06)",
                  color: voiceColorMap.get(activeSegment.voiceId) ?? "var(--ink-primary)",
                }}
              >
                {activeSegment.speaker}
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              flexWrap: "wrap",
              marginBottom: "12px",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontFamily: "var(--font-mono)",
                fontSize: "0.78rem",
                color: "var(--ink-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {chapter.title}
            </h3>

            {book.chapters.length > 1 && onSelectChapter && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  type="button"
                  aria-label="Previous chapter"
                  disabled={chapterIndex <= 0}
                  onClick={() => onSelectChapter(chapterIndex - 1)}
                  style={{
                    padding: "2px 8px",
                    borderRadius: "6px",
                    border: "1px solid var(--border-paper)",
                    background: "rgba(255,255,255,0.65)",
                    cursor: chapterIndex <= 0 ? "not-allowed" : "pointer",
                    opacity: chapterIndex <= 0 ? 0.45 : 1,
                    fontSize: "0.78rem",
                  }}
                >
                  ‹
                </button>
                <select
                  aria-label="Chapter selector"
                  value={chapterIndex}
                  onChange={(e) => onSelectChapter(Number(e.target.value))}
                  style={{
                    maxWidth: "180px",
                    padding: "2px 6px",
                    borderRadius: "6px",
                    border: "1px solid var(--border-paper)",
                    background: "rgba(255,255,255,0.8)",
                    fontSize: "0.76rem",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {book.chapters.map((ch, idx) => (
                    <option key={ch.id} value={idx}>
                      {idx + 1}/{book.chapters.length} · {ch.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Next chapter"
                  disabled={chapterIndex >= book.chapters.length - 1}
                  onClick={() => onSelectChapter(chapterIndex + 1)}
                  style={{
                    padding: "2px 8px",
                    borderRadius: "6px",
                    border: "1px solid var(--border-paper)",
                    background: "rgba(255,255,255,0.65)",
                    cursor:
                      chapterIndex >= book.chapters.length - 1 ? "not-allowed" : "pointer",
                    opacity: chapterIndex >= book.chapters.length - 1 ? 0.45 : 1,
                    fontSize: "0.78rem",
                  }}
                >
                  ›
                </button>
              </div>
            )}
          </div>

          {/* Word-by-word interactive synced prose */}
          <div
            aria-label="Synchronized audiobook text"
            style={{
              fontFamily: "var(--font-book)",
              fontSize: "1.14rem",
              lineHeight: 1.68,
              maxHeight: "320px",
              overflowY: "auto",
              paddingRight: "6px",
            }}
          >
            {chapter.segments.map((seg) => {
              const speakerColor = voiceColorMap.get(seg.voiceId) ?? "#4A505C";
              const isSegActive = activeSegment?.id === seg.id && isPlaying;
              return (
                <div
                  key={seg.id}
                  style={{
                    marginBottom: "12px",
                    paddingLeft: "10px",
                    borderLeft: `3px solid ${isSegActive ? speakerColor : "transparent"}`,
                    transition: "border-color 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "2px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        color: speakerColor,
                      }}
                    >
                      {seg.speaker}
                    </span>

                    {seg.sfxCues.map((cue, idx) => (
                      <button
                        key={`${seg.id}-cue-${idx}`}
                        type="button"
                        onClick={() => onTriggerSfx(cue.type)}
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.68rem",
                          padding: "1px 7px",
                          borderRadius: "999px",
                          border: "1px solid var(--border-paper)",
                          background: "rgba(255, 214, 111, 0.25)",
                          color: "var(--ink-primary)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Volume2 size={10} />
                        {cue.label}
                      </button>
                    ))}
                  </div>

                  <p style={{ margin: 0 }}>
                    {seg.words.map((token) => {
                      const isWordActive = token.globalIndex === activeWordIndex;
                      const isPassed =
                        activeWordIndex > 0 && token.globalIndex < activeWordIndex;
                      return (
                        <React.Fragment key={token.id}>
                          <button
                            type="button"
                            data-word-index={token.globalIndex}
                            onClick={() => onWordClick(token.globalIndex)}
                            style={{
                              background: isWordActive
                                ? "var(--accent-highlight-strong)"
                                : "transparent",
                              border: "none",
                              padding: "0 2px",
                              margin: "0 -1px",
                              borderRadius: "4px",
                              font: "inherit",
                              color: isPassed ? "var(--ink-secondary)" : "var(--ink-primary)",
                              fontWeight: isWordActive ? 700 : "inherit",
                              transition: "background-color 0.1s ease",
                            }}
                          >
                            {token.text}
                          </button>{" "}
                        </React.Fragment>
                      );
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Transport & Engine controls */}
        <div
          style={{
            borderTop: "1px solid var(--border-paper)",
            paddingTop: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              className="pill-btn pill-btn--primary"
              onClick={onTogglePlay}
              style={{ minWidth: "110px", justifyContent: "center" }}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              <span>{isPlaying ? t.readerPauseBtn : t.readerPlayBtn}</span>
            </button>

            <input
              type="range"
              aria-label="Audio timeline"
              min={0}
              max={totalMs}
              value={Math.min(currentMs, totalMs)}
              onChange={(e) => onSeekMs(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#B4691E", cursor: "pointer" }}
            />

            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.78rem",
                color: "var(--ink-secondary)",
                whiteSpace: "nowrap",
              }}
            >
              {formatDurationMs(currentMs)} / {formatDurationMs(totalMs)}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              flexWrap: "wrap",
              fontSize: "0.78rem",
              color: "var(--ink-muted)",
            }}
          >
            <span>{t.readerClickWordHint}</span>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <Sliders size={13} />
                <select
                  aria-label="Audio engine mode"
                  value={ttsMode}
                  onChange={(e) => onTtsModeChange(e.target.value as TtsMode)}
                  style={{
                    borderRadius: "999px",
                    border: "1px solid var(--border-paper)",
                    padding: "3px 8px",
                    background: "rgba(255,255,255,0.8)",
                    fontSize: "0.76rem",
                  }}
                >
                  <option value="kokoro-neural">{t.audioModeKokoro}</option>
                  <option value="web-speech">{t.audioModeWebSpeech}</option>
                  <option value="demo-synth">{t.audioModeDemo}</option>
                  <option value="byok-openai">{t.audioModeByok} (OpenAI/Kokoro)</option>
                  <option value="byok-elevenlabs">{t.audioModeByok} (ElevenLabs)</option>
                </select>
              </label>

              <select
                aria-label="Playback speed"
                value={playbackRate}
                onChange={(e) => onPlaybackRateChange(Number(e.target.value))}
                style={{
                  borderRadius: "999px",
                  border: "1px solid var(--border-paper)",
                  padding: "3px 8px",
                  background: "rgba(255,255,255,0.8)",
                  fontSize: "0.76rem",
                  fontFamily: "var(--font-mono)",
                }}
              >
                <option value={0.85}>0.85x</option>
                <option value={1}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
