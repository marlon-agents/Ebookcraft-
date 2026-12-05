import React from "react";

interface CoverArtworkProps {
  title: string;
  author?: string;
  year?: number;
  chapterLabel?: string;
  palette: [string, string, string];
  isPlaying?: boolean;
}

function extractSurname(author?: string): string {
  if (!author || !author.trim()) return "STUDIO EDITION";
  const parts = author.trim().split(/\s+/);
  return parts[parts.length - 1].toUpperCase();
}

function extractChapterCode(chapterLabel?: string): string {
  if (!chapterLabel || !chapterLabel.trim()) return "CHAPTER I";
  const head = chapterLabel.split(/[—–:&]/)[0].trim();
  if (!head) return "CHAPTER I";
  return head.length <= 15 ? head.toUpperCase() : "CHAPTER I";
}

function wrapCoverTitle(title: string, maxChars = 20): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > 3) {
    return [lines[0], lines[1], `${lines.slice(2).join(" ").slice(0, maxChars - 1)}…`];
  }
  return lines;
}

export const CoverArtwork: React.FC<CoverArtworkProps> = ({
  title,
  author,
  year,
  chapterLabel,
  palette,
  isPlaying = false,
}) => {
  const [dark, mid, accent] = palette;
  const safeId = title.replace(/[^a-zA-Z0-9]/g, "") || "cover";
  const weaveId = `cloth-weave-${safeId}`;
  const surname = extractSurname(author);
  const chapterCode = extractChapterCode(chapterLabel);
  const titleLines = wrapCoverTitle(title, 21);

  const titleFontSize = titleLines.length > 2 ? 14 : titleLines.length === 2 ? 16.5 : 19;
  const lineHeight = titleFontSize * 1.24;
  const titleStartY = 92 - ((titleLines.length - 1) * lineHeight) / 2;

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "8px",
        overflow: "hidden",
        aspectRatio: "16 / 10",
        boxShadow: "0 10px 24px rgba(11, 23, 38, 0.22)",
        background: dark,
      }}
    >
      <svg
        viewBox="0 0 320 200"
        width="100%"
        height="100%"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        <defs>
          <pattern id={weaveId} width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 H6 M3 0 V6" stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.045" />
            <path d="M0 0 H6" stroke="#000000" strokeWidth="0.6" strokeOpacity="0.12" />
          </pattern>
        </defs>

        {/* Clothbound board */}
        <rect width="320" height="200" fill={dark} />
        <rect width="320" height="200" fill={`url(#${weaveId})`} />

        {/* Left spine crease & blind-tooled hinge grooves */}
        <rect x="0" y="0" width="13" height="200" fill="#000000" fillOpacity="0.34" />
        <line x1="13" y1="0" x2="13" y2="200" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="0.8" />
        <line x1="15.5" y1="0" x2="15.5" y2="200" stroke="#000000" strokeOpacity="0.45" strokeWidth="1.2" />

        {/* Top cloth band (Author Surname) */}
        <rect x="16" y="0" width="304" height="44" fill={mid} />
        <rect x="16" y="0" width="304" height="44" fill={`url(#${weaveId})`} />
        <line x1="84" y1="24" x2="118" y2="24" stroke={accent} strokeWidth="1" strokeOpacity="0.85" />
        <text
          x="188"
          y="27.5"
          textAnchor="middle"
          fill="#FAF7F0"
          fontSize="9.5"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          letterSpacing="2.4"
        >
          {surname}
        </text>
        <line x1="258" y1="24" x2="292" y2="24" stroke={accent} strokeWidth="1" strokeOpacity="0.85" />

        {/* Crisp horizontal divider rules */}
        <rect x="16" y="44" width="304" height="3" fill={accent} />
        <rect x="16" y="47" width="304" height="106" fill="#FAF7F0" />
        <rect x="16" y="153" width="304" height="3" fill={accent} />

        {/* Inset editorial hairline frame on cream center band */}
        <line x1="74" y1="53" x2="302" y2="53" stroke={dark} strokeOpacity="0.24" strokeWidth="0.8" />
        <line x1="74" y1="147" x2="302" y2="147" stroke={dark} strokeOpacity="0.24" strokeWidth="0.8" />
        <line x1="74" y1="53" x2="74" y2="59" stroke={dark} strokeOpacity="0.35" strokeWidth="0.8" />
        <line x1="302" y1="53" x2="302" y2="59" stroke={dark} strokeOpacity="0.35" strokeWidth="0.8" />
        <line x1="74" y1="141" x2="74" y2="147" stroke={dark} strokeOpacity="0.35" strokeWidth="0.8" />
        <line x1="302" y1="141" x2="302" y2="147" stroke={dark} strokeOpacity="0.35" strokeWidth="0.8" />

        {/* Book title in display serif */}
        {titleLines.map((line, idx) => (
          <text
            key={`${line}-${idx}`}
            x="188"
            y={titleStartY + idx * lineHeight}
            textAnchor="middle"
            fill={dark}
            fontSize={titleFontSize}
            fontWeight="600"
            fontFamily="var(--font-display)"
          >
            {line}
          </text>
        ))}

        {/* Chapter emblem: flanking rules + geometric diamond fleuron + chapter label */}
        <line x1="88" y1="131" x2="124" y2="131" stroke={mid} strokeOpacity="0.55" strokeWidth="0.9" />
        <polygon points="130,131 133,128 136,131 133,134" fill={mid} fillOpacity="0.75" />
        <text
          x="188"
          y="134"
          textAnchor="middle"
          fill={mid}
          fontSize="8.5"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          letterSpacing="1.6"
        >
          {chapterCode}
        </text>
        <polygon points="240,131 243,128 246,131 243,134" fill={mid} fillOpacity="0.75" />
        <line x1="252" y1="131" x2="288" y2="131" stroke={mid} strokeOpacity="0.55" strokeWidth="0.9" />

        {/* Bottom cloth band */}
        <rect x="16" y="156" width="304" height="44" fill={dark} />
        <rect x="16" y="156" width="304" height="44" fill={`url(#${weaveId})`} />
        <text
          x="188"
          y="181"
          textAnchor="middle"
          fill={accent}
          fontSize="8.5"
          fontWeight="500"
          fontFamily="var(--font-mono)"
          letterSpacing="2.2"
          opacity="0.92"
        >
          {year ? `PUBLIC DOMAIN · ${year}` : "EBOOKCRAFT STUDIO"}
        </text>
      </svg>

      {/* Signature yellow bookmark ribbon */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "5%",
          width: "10.6%",
          height: "27%",
          background: "#FFD66F",
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: "8%",
          boxShadow: "0 4px 10px rgba(0,0,0,0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2.5px",
          }}
        >
          {[9, 15, 11].map((h, i) => (
            <span
              key={i}
              style={{
                width: "2.5px",
                height: `${isPlaying ? h + (i % 2 === 0 ? 4 : -2) : h}px`,
                background: "#16181D",
                borderRadius: "2px",
                transition: "height 0.25s ease",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
