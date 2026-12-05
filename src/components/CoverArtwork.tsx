import React from "react";

interface CoverArtworkProps {
  title: string;
  palette: [string, string, string];
  isPlaying?: boolean;
}

export const CoverArtwork: React.FC<CoverArtworkProps> = ({
  title,
  palette,
  isPlaying = false,
}) => {
  const [dark, mid, accent] = palette;
  const gradId = `cover-grad-${title.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "10px",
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
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={dark} />
            <stop offset="65%" stopColor={mid} />
            <stop offset="100%" stopColor={dark} />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill={`url(#${gradId})`} />
        <circle cx="240" cy="68" r="54" fill={accent} opacity="0.18" />
        <circle cx="240" cy="68" r="24" fill={accent} opacity="0.72" />
        {/* Stylized silhouette horizon */}
        <path
          d="M0 155 L42 128 L78 144 L128 110 L176 138 L224 118 L272 142 L320 124 L320 200 L0 200 Z"
          fill={dark}
          opacity="0.78"
        />
        <path
          d="M0 170 Q80 150 160 172 T320 164 L320 200 L0 200 Z"
          fill="#09111c"
          opacity="0.85"
        />
        {/* Decorative stars / dust motes */}
        <circle cx="52" cy="44" r="2" fill="#FFF7DF" opacity="0.7" />
        <circle cx="110" cy="30" r="1.5" fill="#FFF7DF" opacity="0.6" />
        <circle cx="174" cy="54" r="2.2" fill={accent} opacity="0.85" />
      </svg>

      {/* Signature yellow bookmark ribbon */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "16px",
          width: "34px",
          height: "58px",
          background: "#FFD66F",
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: "10px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "3px",
          }}
        >
          {[10, 18, 12].map((h, i) => (
            <span
              key={i}
              style={{
                width: "3px",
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
