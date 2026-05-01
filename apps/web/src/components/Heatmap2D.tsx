import { useEffect, useRef } from 'react';

interface Props {
  cols: number;
  rows: number;
  cell: number;
  data: number[];
  max: number;
  width: number;
  height: number;
}

/**
 * Canvas 渐变热力图叠层。颜色 ramp：cyan → green → yellow → red。
 */
export default function Heatmap2D({ cols, rows, cell, data, max, width, height }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (max <= 0) return;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = data[y * cols + x] ?? 0;
        if (v <= 0) continue;
        const t = Math.min(1, v / max);
        ctx.fillStyle = ramp(t);
        ctx.globalAlpha = 0.7;
        // 用稍大的圆而不是矩形，融合时更柔和
        ctx.beginPath();
        ctx.arc(x * cell + cell / 2, y * cell + cell / 2, cell * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }, [cols, rows, cell, data, max, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        filter: 'blur(8px)',
        mixBlendMode: 'screen',
      }}
    />
  );
}

function ramp(t: number) {
  // 0 → cyan, 0.4 → green, 0.7 → orange, 1 → red
  const stops = [
    { t: 0, c: [0, 229, 255] },
    { t: 0.4, c: [0, 255, 163] },
    { t: 0.7, c: [255, 139, 58] },
    { t: 1, c: [255, 59, 107] },
  ] as const;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]!;
    const b = stops[i]!;
    if (t <= b.t) {
      const f = (t - a.t) / (b.t - a.t);
      const r = Math.round(a.c[0] + (b.c[0] - a.c[0]) * f);
      const g = Math.round(a.c[1] + (b.c[1] - a.c[1]) * f);
      const bl = Math.round(a.c[2] + (b.c[2] - a.c[2]) * f);
      return `rgb(${r},${g},${bl})`;
    }
  }
  return 'rgb(255,59,107)';
}
