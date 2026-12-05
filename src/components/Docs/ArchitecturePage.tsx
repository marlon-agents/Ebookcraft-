import React from "react";
import { Cpu, FileCode2, Layers, ShieldCheck } from "lucide-react";

export const ArchitecturePage: React.FC = () => {
  const cards = [
    {
      icon: <Layers size={20} color="#B4691E" />,
      title: "1. Modular Clean-Room Design",
      body: "Built around independent layers: a tactile paper/stage CSS token system, pure TypeScript EPUB/Markdown parsers, O(log n) word-timestamp synchronization, and pluggable Web Audio / TTS providers.",
    },
    {
      icon: <Cpu size={20} color="#B4691E" />,
      title: "2. Word-Synced Playback Engine",
      body: "Every word token stores [startMs, endMs, segmentId]. Binary search maps audio clock ticks to the active word while clicking any word resolves the exact seek timestamp immediately.",
    },
    {
      icon: <FileCode2 size={20} color="#B4691E" />,
      title: "3. Client-Side EPUB & Dialogue Studio",
      body: "JSZip inspects META-INF/container.xml, OPF manifest, and spine chapters directly in browser memory. Quoted dialogue and speaker cues auto-assign character VoiceProfiles.",
    },
    {
      icon: <ShieldCheck size={20} color="#B4691E" />,
      title: "4. Zero Lock-In & Open Formats",
      body: "Export structured Ebookcraft JSON projects, standard WebVTT/SRT subtitles, or synthesized 16-bit PCM WAV files — ready for any player or self-hosted Kokoro/Piper pipeline.",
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
        Clean-Room Open Architecture
      </h1>
      <p style={{ margin: "0 0 28px", color: "var(--ink-secondary)", fontSize: "1rem" }}>
        Ebookcraft is an MIT-licensed interactive audiobook reader and converter designed around
        open web standards and zero proprietary dependencies.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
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
