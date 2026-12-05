import React, { useEffect, useRef } from "react";

interface WaveformCanvasProps {
  progress: number;
  isPlaying: boolean;
  accentColor?: string;
}

export const WaveformCanvas: React.FC<WaveformCanvasProps> = ({
  progress,
  isPlaying,
  accentColor = "#B4691E",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    let rafId = 0;
    let phase = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const bars = 42;
      const barWidth = Math.max(2, Math.floor((width - bars * 2) / bars));

      for (let i = 0; i < bars; i += 1) {
        const ratio = i / bars;
        const baseAmp =
          0.32 +
          0.48 * Math.abs(Math.sin(i * 0.48 + (isPlaying ? phase : 0.7))) *
            (0.65 + 0.35 * Math.cos(i * 0.21));
        const barH = Math.max(4, Math.round(baseAmp * (height - 8)));
        const x = i * (barWidth + 2);
        const y = Math.round((height - barH) / 2);

        const played = ratio <= progress;
        ctx.fillStyle = played ? accentColor : "rgba(26, 29, 35, 0.16)";
        ctx.fillRect(x, y, barWidth, barH);
      }

      if (isPlaying) {
        phase += 0.12;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [progress, isPlaying, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={44}
      aria-label="Audio waveform progress"
      style={{
        width: "100%",
        height: "44px",
        display: "block",
      }}
    />
  );
};
