import React, { useState } from "react";
import { Mic, Volume2 } from "lucide-react";
import type { BookRecord, SfxKind } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";

interface VoiceStickersProps {
  books: readonly BookRecord[];
  onTriggerSfx: (kind: SfxKind) => void;
  onPreviewVoice: (voiceId: string, line: string, book: BookRecord) => void;
}

export const VoiceStickers: React.FC<VoiceStickersProps> = ({
  books,
  onTriggerSfx,
  onPreviewVoice,
}) => {
  const { t } = useI18n();
  const [activeStickerKey, setActiveStickerKey] = useState<string | null>(null);

  const stickers = books
    .flatMap((book) =>
      book.cast
        .filter((v) => v.role === "character")
        .map((voice) => ({
          key: `${book.id}-${voice.id}`,
          book,
          voice,
        })),
    )
    .slice(0, 6);

  return (
    <section className="container" style={{ marginTop: "68px" }}>
      <div style={{ textAlign: "center", maxWidth: "660px", margin: "0 auto 28px" }}>
        <h2
          style={{
            margin: "0 0 8px",
            fontFamily: "var(--font-display)",
            fontSize: "2rem",
            fontWeight: 500,
          }}
        >
          {t.stickersTitle}
        </h2>
        <p style={{ margin: 0, color: "var(--ink-secondary)" }}>{t.stickersDesc}</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "16px",
        }}
      >
        {stickers.map(({ key, book, voice }, idx) => {
          const isActive = activeStickerKey === key;
          const tilt = idx % 2 === 0 ? "-1.2deg" : "1.2deg";
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveStickerKey(key);
                onTriggerSfx("chime");
                onPreviewVoice(voice.id, voice.sampleLine, book);
              }}
              style={{
                textAlign: "left",
                padding: "18px",
                borderRadius: "16px",
                border: isActive
                  ? `2px solid ${voice.accentColor}`
                  : "2px solid rgba(26, 29, 35, 0.12)",
                background: "#FFFFFF",
                boxShadow: isActive
                  ? "0 14px 30px rgba(26, 29, 35, 0.14)"
                  : "0 6px 16px rgba(26, 29, 35, 0.06)",
                transform: isActive ? "scale(1.02) rotate(0deg)" : `rotate(${tilt})`,
                transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    background: voice.accentColor,
                    color: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {isActive ? <Volume2 size={16} /> : <Mic size={16} />}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    color: "var(--ink-muted)",
                  }}
                >
                  {book.title}
                </span>
              </div>

              <div>
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>{voice.name}</div>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontFamily: "var(--font-book)",
                    fontStyle: "italic",
                    fontSize: "0.9rem",
                    color: "var(--ink-secondary)",
                  }}
                >
                  “{voice.sampleLine}”
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
