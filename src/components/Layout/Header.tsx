import React from "react";
import { BookOpen, Globe, Settings2, Sparkles } from "lucide-react";
import type { LanguageCode } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";

export type AppRoute = "home" | "listen" | "studio" | "architecture";

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenTtsModal: () => void;
}

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: "EN",
  "pt-BR": "PT",
  es: "ES",
  fr: "FR",
};

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenTtsModal,
}) => {
  const { language, setLanguage, t } = useI18n();

  return (
    <header
      className="paper-surface"
      style={{
        borderBottom: "1px solid var(--border-paper)",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          minHeight: "68px",
          flexWrap: "wrap",
          paddingTop: "8px",
          paddingBottom: "8px",
        }}
      >
        <button
          type="button"
          onClick={() => onNavigate("home")}
          style={{
            background: "none",
            border: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: 0,
            fontFamily: "var(--font-display)",
            fontSize: "1.6rem",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "var(--ink-primary)",
          }}
        >
          <BookOpen size={22} strokeWidth={2.2} />
          <span>{t.brand}</span>
        </button>

        <nav
          aria-label="Main"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            fontSize: "0.95rem",
            fontWeight: 500,
          }}
        >
          {(
            [
              ["listen", t.navListen],
              ["studio", t.navStudio],
              ["architecture", t.navArchitecture],
            ] as const
          ).map(([route, label]) => {
            const active = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                style={{
                  background: "none",
                  border: "none",
                  padding: "6px 2px",
                  color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                  fontWeight: active ? 700 : 500,
                  borderBottom: active
                    ? "2px solid var(--ink-primary)"
                    : "2px solid transparent",
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <label
            className="pill-btn"
            style={{ padding: "6px 12px", fontSize: "0.85rem", cursor: "pointer" }}
          >
            <Globe size={15} />
            <span className="sr-only">Language</span>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              style={{
                background: "transparent",
                border: "none",
                fontWeight: 600,
                outline: "none",
                cursor: "pointer",
              }}
            >
              {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="pill-btn"
            onClick={onOpenTtsModal}
            style={{ padding: "8px 14px", fontSize: "0.88rem" }}
          >
            <Settings2 size={15} />
            <span>{t.ttsSettings}</span>
          </button>

          <button
            type="button"
            className="pill-btn pill-btn--primary"
            onClick={() => onNavigate("studio")}
          >
            <Sparkles size={15} />
            <span>{t.ctaCraft}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
