import { useMemo } from 'react';
import { useLiveStore } from '../store/live';

function Tile({
  label,
  value,
  unit,
  accent = 'neon',
  hint,
}: {
  label: string;
  value: string | number;
  unit?: string;
  accent?: 'neon' | 'neon2' | 'alert' | 'warn';
  hint?: string;
}) {
  const color =
    accent === 'alert'
      ? 'var(--color-alert)'
      : accent === 'warn'
        ? 'var(--color-alert-2)'
        : accent === 'neon2'
          ? 'var(--color-neon-2)'
          : 'var(--color-neon)';
  return (
    <div className="neon-panel relative px-5 py-3 min-w-[170px]">
      <span className="neon-corner neon-corner-tl" />
      <span className="neon-corner neon-corner-br" />
      <div className="text-[10px] tracking-[0.2em] text-[var(--color-text-soft)] uppercase">
        {label}
      </div>
      <div className="flex items-end gap-2 mt-1">
        <div className="text-3xl font-mono tnum font-semibold" style={{ color, textShadow: `0 0 12px ${color}66` }}>
          {value}
        </div>
        {unit && <div className="text-xs text-[var(--color-text-dim)] mb-1">{unit}</div>}
      </div>
      {hint && <div className="text-[10px] text-[var(--color-text-soft)] mt-0.5">{hint}</div>}
    </div>
  );
}

export default function KpiBar() {
  const positions = useLiveStore((s) => s.positions);
  const active = useLiveStore((s) => s.activeAlerts);
  const recent = useLiveStore((s) => s.recentAlerts);

  const stats = useMemo(() => {
    const total = positions.size;
    const inBath = [...positions.values()].filter((p) => p.zoneId.startsWith('bath')).length;
    const inLounge = [...positions.values()].filter(
      (p) => p.zoneId === 'lounge' || p.zoneId === 'dining',
    ).length;
    const inCorridor = [...positions.values()].filter((p) => p.zoneId.startsWith('cor')).length;
    const linger = [...active.values()].filter((a) => a.kind === 'linger').length;
    const wander = [...active.values()].filter((a) => a.kind === 'wander').length;
    return { total, inBath, inLounge, inCorridor, linger, wander, today: recent.length };
  }, [positions, active, recent]);

  return (
    <div className="flex items-stretch gap-3">
      <Tile label="在院在线" value={stats.total} unit="人" accent="neon2" hint="实时定位活跃数" />
      <Tile
        label="进行中告警"
        value={stats.linger + stats.wander}
        unit="条"
        accent={stats.linger + stats.wander > 0 ? 'alert' : 'neon'}
        hint={`滞留 ${stats.linger} · 徘徊 ${stats.wander}`}
      />
      <Tile label="今日累计事件" value={stats.today} unit="条" />
      <Tile label="走廊在途" value={stats.inCorridor} unit="人" accent="warn" />
      <Tile label="公共区" value={stats.inLounge} unit="人" />
      <Tile label="卫生间" value={stats.inBath} unit="人" accent={stats.inBath > 2 ? 'warn' : 'neon'} />
    </div>
  );
}
