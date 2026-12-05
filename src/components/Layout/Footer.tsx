import React from "react";
import { BookOpen, Github, Scale } from "lucide-react";
import { useI18n } from "../../i18n/I18nContext";
import type { AppRoute } from "./Header";

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useI18n();

  return (
    <footer
      className="lavender-band"
      style={{
        borderTop: "1px solid var(--border-paper)",
        padding: "52px 0",
        marginTop: "64px",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "24px",
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              fontFamily: "var(--font-display)",
              fontSize: "1.5rem",
              fontWeight: 600,
            }}
          >
            <BookOpen size={20} />
            <span>{t.brand}</span>
          </div>
          <p style={{ margin: "8px 0 0", color: "var(--ink-secondary)", maxWidth: "46ch" }}>
            {t.footerTagline}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
          <span
            className="pill-btn"
            style={{ background: "rgba(255,255,255,0.65)", cursor: "default" }}
          >
            <Scale size={14} />
            <span>{t.footerMitBadge}</span>
          </span>

          <button
            type="button"
            className="pill-btn"
            onClick={() => onNavigate("architecture")}
          >
            <span>{t.footerOpenSource}</span>
          </button>

          <a
            href="https://github.com/marlon-agents/Ebookcraft-"
            target="_blank"
            rel="noreferrer"
            className="pill-btn pill-btn--dark"
          >
            <Github size={15} />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
