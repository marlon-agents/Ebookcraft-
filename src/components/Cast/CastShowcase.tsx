import React, { useState } from "react";
import { BookMarked, Volume2 } from "lucide-react";
import type { BookRecord, SfxKind } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";

interface CastShowcaseProps {
  book: BookRecord;
  onTriggerSfx: (kind: SfxKind) => void;
  onPreviewVoice: (voiceId: string, line: string) => void;
}

const SFX_LIST: Array<{ kind: SfxKind; label: string }> = [
  { kind: "rain", label: "London Rain" },
  { kind: "harbor-waves", label: "Harbor Waves" },
  { kind: "footsteps", label: "Cobble Footsteps" },
  { kind: "door-creak", label: "Oak Door Creak" },
  { kind: "page-turn", label: "Page Turn" },
  { kind: "chime", label: "Chronometer Chime" },
];

export const CastShowcase: React.FC<CastShowcaseProps> = ({
  book,
  onTriggerSfx,
  onPreviewVoice,
}) => {
  const { t } = useI18n();
  const [lastSfx, setLastSfx] = useState<SfxKind | null>(null);

  const handleSfx = (kind: SfxKind) => {
    setLastSfx(kind);
    onTriggerSfx(kind);
  };

  return (
    <section className="container" style={{ marginTop: "68px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "28px",
          alignItems: "stretch",
        }}
      >
        {/* Left card: Procedural SFX mixer */}
        <div
          className="paper-surface"
          style={{
            borderRadius: "18px",
            border: "1px solid var(--border-paper)",
            padding: "28px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <p
            style={{
              margin: "0 0 6px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--accent-amber)",
              fontWeight: 600,
            }}
          >
            {t.castSectionEyebrow}
          </p>
          <h2
            style={{
              margin: "0 0 10px",
              fontFamily: "var(--font-display)",
              fontSize: "1.8rem",
              fontWeight: 500,
              lineHeight: 1.2,
            }}
          >
            {t.sfxSectionTitle}
          </h2>
          <p style={{ margin: "0 0 20px", color: "var(--ink-secondary)", fontSize: "0.95rem" }}>
            {t.castSectionDesc}
          </p>

          <p
            style={{
              margin: "0 0 10px",
              fontSize: "0.8rem",
              fontFamily: "var(--font-mono)",
              color: "var(--ink-muted)",
            }}
          >
            {t.sfxTriggerHint}:
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {SFX_LIST.map((item) => {
              const active = lastSfx === item.kind;
              return (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => handleSfx(item.kind)}
                  className={active ? "pill-btn pill-btn--primary" : "pill-btn"}
                  style={{ fontSize: "0.86rem", padding: "8px 14px" }}
                >
                  <Volume2 size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right card: Active book's full cast voices */}
        <div
          className="paper-surface"
          style={{
            borderRadius: "18px",
            border: "1px solid var(--border-paper)",
            padding: "28px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <BookMarked size={16} color="#B4691E" />
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.76rem",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--ink-muted)",
              }}
            >
              {book.title}
            </span>
          </div>
          <h2
            style={{
              margin: "0 0 16px",
              fontFamily: "var(--font-display)",
              fontSize: "1.8rem",
              fontWeight: 500,
              lineHeight: 1.2,
            }}
          >
            {t.castSectionTitle}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {book.cast.map((voice) => (
              <div
                key={voice.id}
                style={{
                  border: "1px solid var(--border-paper)",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  background: "rgba(255,255,255,0.6)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        width: "10px",
                        height: "10px",
                        borderRadius: "50%",
                        background: voice.accentColor,
                      }}
                    />
                    <strong style={{ fontSize: "0.96rem" }}>{voice.name}</strong>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.72rem",
                        color: "var(--ink-muted)",
                      }}
                    >
                      {voice.timbre} · pitch {voice.pitch.toFixed(2)}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                    {voice.description}
                  </p>
                </div>

                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => onPreviewVoice(voice.id, voice.sampleLine)}
                  style={{ padding: "6px 12px", fontSize: "0.82rem", flexShrink: 0 }}
                >
                  <Volume2 size={14} />
                  <span>Audition</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
