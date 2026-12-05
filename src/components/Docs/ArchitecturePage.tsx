import React from "react";
import { Cpu, FileAudio, FileCode2, Layers } from "lucide-react";

export const ArchitecturePage: React.FC = () => {
  const cards = [
    {
      icon: <Layers size={20} color="#B4691E" />,
      title: "1. Layered Client-Side Design",
      body: "Four decoupled modules: CSS paper-and-stage tokens, pure TypeScript EPUB/Markdown parsers, O(log n) word-timestamp lookup, and interchangeable Web Audio / TTS providers.",
    },
    {
      icon: <Cpu size={20} color="#B4691E" />,
      title: "2. Word-Synced Playback Engine",
      body: "Every word token stores [startMs, endMs, segmentId]. Binary search maps playback clock ticks to the active word while clicking any word seeks directly to its startMs offset.",
    },
    {
      icon: <FileCode2 size={20} color="#B4691E" />,
      title: "3. Browser EPUB & Dialogue Parser",
      body: "JSZip reads META-INF/container.xml, OPF manifests, and spine XHTML chapters directly in browser memory. Quoted dialogue and speaker tags assign character VoiceProfiles.",
    },
    {
      icon: <FileAudio size={20} color="#B4691E" />,
      title: "4. Open Export Formats",
      body: "Export structured Ebookcraft JSON projects, standard WebVTT/SRT subtitles, or 16-bit mono PCM WAV audio for local playback or self-hosted Kokoro and Piper pipelines.",
    },
  ];

  return (
    <section className="container" style={{ paddingTop: "36px", maxWidth: "960px" }}>
      <h1
        style={{
          margin: "0 0 10px",
          fontFamily: "var(--font-display)",
          fontSize: "2.2rem",
          fontWeight: 500,
        }}
      >
        System Architecture
      </h1>
      <p style={{ margin: "0 0 28px", color: "var(--ink-secondary)", fontSize: "1rem" }}>
        Ebookcraft is an MIT-licensed audiobook reader and EPUB converter built with React,
        TypeScript, and the Web Audio API without external audio or runtime service dependencies.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: "18px",
        }}
      >
        {cards.map((card) => (
          <article
            key={card.title}
            className="paper-surface"
            style={{
              borderRadius: "16px",
              border: "1px solid var(--border-paper)",
              padding: "22px",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div style={{ marginBottom: "10px" }}>{card.icon}</div>
            <h2 style={{ margin: "0 0 8px", fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>
              {card.title}
            </h2>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
              {card.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
