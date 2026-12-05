import React from "react";
import { X } from "lucide-react";
import type { ByokConfig, TtsMode } from "../../audio/types";

interface TtsSettingsModalProps {
  isOpen: boolean;
  config: ByokConfig;
  onChange: (next: ByokConfig) => void;
  onClose: () => void;
}

export const TtsSettingsModal: React.FC<TtsSettingsModalProps> = ({
  isOpen,
  config,
  onChange,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TTS Engine Settings"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(9, 19, 32, 0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 80,
      }}
    >
      <div
        className="paper-surface"
        style={{
          width: "100%",
          maxWidth: "520px",
          borderRadius: "18px",
          padding: "24px",
          border: "1px solid var(--border-paper)",
          boxShadow: "var(--shadow-book)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.5rem" }}>
            TTS & Audio Engine
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            style={{ background: "none", border: "none", padding: "4px" }}
          >
            <X size={20} />
          </button>
        </div>

        <p style={{ margin: "0 0 16px", fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
          Ebookcraft runs offline with procedural WAV synthesis or your browser&apos;s Web Speech
          API, and optionally connects to any OpenAI-compatible (Kokoro, Piper, LocalAI) or
          ElevenLabs endpoint using keys stored only in your browser session.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
            Active Engine
            <select
              value={config.mode}
              onChange={(e) => onChange({ ...config, mode: e.target.value as TtsMode })}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-paper)",
                background: "#FFFFFF",
              }}
            >
              <option value="kokoro-neural">Neural AI (Kokoro-82M Free in Browser, WebGPU/WASM)</option>
              <option value="web-speech">Browser Web Speech API (Natural/OS Voices)</option>
              <option value="demo-synth">Demo Synth (Offline Aligned WAV + Word Cursor)</option>
              <option value="byok-openai">BYOK OpenAI-Compatible (/v1/audio/speech)</option>
              <option value="byok-elevenlabs">BYOK ElevenLabs (/with-timestamps)</option>
            </select>
          </label>

          {(config.mode === "byok-openai" || config.mode === "byok-elevenlabs") && (
            <>
              {config.mode === "byok-openai" && (
                <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                  Endpoint Base URL
                  <input
                    type="url"
                    value={config.baseUrl}
                    onChange={(e) => onChange({ ...config, baseUrl: e.target.value })}
                    placeholder="https://api.openai.com or http://localhost:8880"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-paper)",
                      background: "#FFFFFF",
                    }}
                  />
                </label>
              )}

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                API Key (session-only, never committed)
                <input
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
                  placeholder="sk-..."
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-paper)",
                    background: "#FFFFFF",
                  }}
                />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                  Model
                  <input
                    type="text"
                    value={config.model}
                    onChange={(e) => onChange({ ...config, model: e.target.value })}
                    placeholder="gpt-4o-mini-tts"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-paper)",
                      background: "#FFFFFF",
                    }}
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
                  Default Voice ID
                  <input
                    type="text"
                    value={config.voiceId}
                    onChange={(e) => onChange({ ...config, voiceId: e.target.value })}
                    placeholder="alloy"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-paper)",
                      background: "#FFFFFF",
                    }}
                  />
                </label>
              </div>
            </>
          )}
        </div>

        <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
          <button type="button" className="pill-btn pill-btn--primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
