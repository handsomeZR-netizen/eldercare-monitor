import { useEffect, useState } from 'react';
import NeonPanel from '../components/NeonPanel';
import Heatmap2D from '../components/Heatmap2D';
import { useLiveStore } from '../store/live';

interface HeatmapResp {
  from: number;
  to: number;
  cols: number;
  rows: number;
  cell: number;
  max: number;
  data: number[];
}

const WINDOWS = [
  { sec: 15 * 60, label: '15 分钟' },
  { sec: 60 * 60, label: '1 小时' },
  { sec: 6 * 60 * 60, label: '6 小时' },
  { sec: 24 * 60 * 60, label: '24 小时' },
];

export default function HeatmapPage() {
  const floor = useLiveStore((s) => s.floor);
  const clockMs = useLiveStore((s) => s.clockMs);
  const [windowSec, setWindowSec] = useState(60 * 60);
  const [resp, setResp] = useState<HeatmapResp | null>(null);

  useEffect(() => {
    if (!clockMs) return;
    const fetchOnce = () => {
      const to = useLiveStore.getState().clockMs || Date.now();
      fetch(`/api/heatmap?windowSec=${windowSec}&to=${to}`)
        .then((r) => r.json())
        .then(setResp);
    };
    fetchOnce();
    const id = setInterval(fetchOnce, 4000);
    return () => clearInterval(id);
  }, [windowSec, clockMs]);

  return (
    <div className="h-full p-4 flex flex-col gap-3">
      <NeonPanel
        title="热力分析 · 区域活跃度"
        right={
          <div className="flex items-center gap-2">
            {WINDOWS.map((w) => (
              <button
                key={w.sec}
                onClick={() => setWindowSec(w.sec)}
                className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                  windowSec === w.sec
                    ? 'bg-[var(--color-neon)] text-[var(--color-bg)]'
                    : 'bg-[rgba(0,229,255,0.06)] text-[var(--color-text-dim)]'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        }
        className="flex-1 min-h-0 flex flex-col"
        bodyClassName="flex-1 min-h-0"
      >
        <div className="absolute inset-0 p-2">
          {floor && (
            <div className="relative w-full h-full">
              {/* 底图 */}
              <svg
                viewBox={`0 0 ${floor.width} ${floor.height}`}
                className="absolute inset-0 w-full h-full"
              >
                <defs>
                  <pattern id="grid3" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path
                      d="M 32 0 L 0 0 0 32"
                      fill="none"
                      stroke="rgba(0,229,255,0.05)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width={floor.width} height={floor.height} fill="url(#grid3)" />
                {floor.zones.map((z) => {
                  const points = z.polygon.map((p) => p.join(',')).join(' ');
                  return (
                    <g key={z.id}>
                      <polygon
                        points={points}
                        fill="rgba(255,255,255,0.012)"
                        stroke={
                          z.type === 'corridor'
                            ? 'rgba(124,92,255,0.25)'
                            : 'rgba(0,229,255,0.2)'
                        }
                        strokeWidth={1}
                      />
                      <text
                        x={z.anchor[0]}
                        y={z.anchor[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{
                          fontSize: 11,
                          fill: 'rgba(203,213,225,0.55)',
                          paintOrder: 'stroke',
                          stroke: 'rgba(10,14,39,0.6)',
                          strokeWidth: 2,
                        }}
                      >
                        {z.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {/* 热力 */}
              {resp && (
                <div className="absolute inset-0 pointer-events-none">
                  <Heatmap2D
                    cols={resp.cols}
                    rows={resp.rows}
                    cell={resp.cell}
                    data={resp.data}
                    max={resp.max}
                    width={floor.width}
                    height={floor.height}
                  />
                </div>
              )}
              {/* 图例 */}
              <div className="absolute bottom-3 right-3 neon-panel px-3 py-2 text-[10px] flex items-center gap-2">
                <span className="text-[var(--color-text-soft)]">低</span>
                <div
                  className="w-32 h-2 rounded"
                  style={{
                    background:
                      'linear-gradient(90deg, rgb(0,229,255), rgb(0,255,163), rgb(255,139,58), rgb(255,59,107))',
                  }}
                />
                <span className="text-[var(--color-alert)]">高</span>
                <span className="ml-2 text-[var(--color-text-dim)] font-mono tnum">
                  峰值 {resp?.max ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>
      </NeonPanel>
    </div>
  );
}
