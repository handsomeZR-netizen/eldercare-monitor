import { useMemo } from 'react';
import { useLiveStore } from '../store/live';

/**
 * 实时人数 Top 区域：展示当前各区域人数。
 */
export default function ZoneStats() {
  const positions = useLiveStore((s) => s.positions);
  const floor = useLiveStore((s) => s.floor);

  const rows = useMemo(() => {
    if (!floor) return [];
    const counts = new Map<string, number>();
    for (const p of positions.values()) {
      counts.set(p.zoneId, (counts.get(p.zoneId) ?? 0) + 1);
    }
    return floor.zones
      .filter((z) => z.type !== 'corridor' && z.type !== 'entry')
      .map((z) => ({ zone: z, count: counts.get(z.id) ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [positions, floor]);

  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="px-4 py-3 space-y-1.5">
      <div className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-text-soft)] mb-1">
        实时区域人数 TOP6
      </div>
      {rows.map((r) => (
        <div key={r.zone.id} className="flex items-center gap-2 text-xs">
          <div className="w-20 text-[var(--color-text-dim)]">{r.zone.name}</div>
          <div className="flex-1 h-3 bg-[rgba(0,229,255,0.05)] rounded overflow-hidden">
            <div
              className="h-full rounded"
              style={{
                width: `${(r.count / max) * 100}%`,
                background: 'linear-gradient(90deg, rgba(0,229,255,0.65), rgba(0,255,163,0.65))',
              }}
            />
          </div>
          <div className="w-6 text-right font-mono tnum text-[var(--color-neon)]">{r.count}</div>
        </div>
      ))}
    </div>
  );
}
