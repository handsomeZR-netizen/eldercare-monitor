import { useMemo } from 'react';
import { useLiveStore } from '../store/live';

/**
 * 24h 告警趋势：按模拟世界小时聚合 recentAlerts 数量。
 */
export default function TrendSpark() {
  const recent = useLiveStore((s) => s.recentAlerts);
  const clockMs = useLiveStore((s) => s.clockMs);

  const buckets = useMemo(() => {
    if (!clockMs) return Array(24).fill(0);
    const now = clockMs;
    const arr = Array(24).fill(0);
    for (const a of recent) {
      const diff = now - a.startTs;
      if (diff < 0 || diff > 24 * 3600 * 1000) continue;
      const idx = 23 - Math.floor(diff / (3600 * 1000));
      if (idx >= 0 && idx < 24) arr[idx]++;
    }
    return arr;
  }, [recent, clockMs]);

  const max = Math.max(1, ...buckets);
  const W = 280;
  const H = 60;
  const step = W / 24;

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-text-soft)]">
          24h 告警趋势
        </div>
        <div className="text-[10px] text-[var(--color-text-dim)]">
          峰值 <span className="font-mono tnum text-[var(--color-neon)]">{max}</span>
        </div>
      </div>
      <svg width={W} height={H} className="w-full">
        <defs>
          <linearGradient id="trend-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,229,255,0.5)" />
            <stop offset="100%" stopColor="rgba(0,229,255,0)" />
          </linearGradient>
        </defs>
        {buckets.map((v, i) => {
          const h = (v / max) * (H - 8);
          return (
            <rect
              key={i}
              x={i * step + 1}
              y={H - h}
              width={step - 2}
              height={h}
              fill="url(#trend-grad)"
              stroke="rgba(0,229,255,0.45)"
              strokeWidth={0.6}
              rx={1}
            />
          );
        })}
      </svg>
      <div className="flex justify-between text-[9px] text-[var(--color-text-soft)] mt-1 font-mono tnum">
        <span>-24h</span>
        <span>-12h</span>
        <span>现在</span>
      </div>
    </div>
  );
}
