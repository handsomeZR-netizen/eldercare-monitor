import { useLiveStore } from '../store/live';
import { fmtClock } from '../lib/format';
import { useMemo } from 'react';

const SEV_COLOR = {
  high: 'var(--color-alert)',
  mid: 'var(--color-alert-2)',
  low: 'var(--color-neon)',
} as const;

const KIND_LABEL: Record<string, string> = { linger: '滞留', wander: '徘徊' };

export default function AlertFeed({ onSelect }: { onSelect?: (residentId: string) => void }) {
  const recent = useLiveStore((s) => s.recentAlerts);
  const active = useLiveStore((s) => s.activeAlerts);
  const list = useMemo(() => {
    return recent.slice(0, 60);
  }, [recent]);

  if (list.length === 0) {
    return (
      <div className="px-4 py-8 text-center text-[var(--color-text-soft)] text-xs">
        暂无告警事件
      </div>
    );
  }

  return (
    <div className="overflow-auto max-h-full">
      {list.map((a) => {
        const isActive = active.has(a.id);
        const color = SEV_COLOR[a.severity];
        return (
          <button
            key={a.id}
            onClick={() => onSelect?.(a.residentId)}
            className="w-full text-left px-4 py-2.5 border-b border-[rgba(0,229,255,0.06)] hover:bg-[rgba(0,229,255,0.04)] transition relative"
          >
            <span
              className="absolute left-0 top-0 bottom-0 w-[3px]"
              style={{
                background: color,
                boxShadow: isActive ? `0 0 10px ${color}` : undefined,
              }}
            />
            <div className="flex items-center gap-2">
              <span
                className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                style={{ background: `${color}22`, color }}
              >
                {KIND_LABEL[a.kind]} · {a.severity.toUpperCase()}
              </span>
              {isActive && (
                <span className="text-[10px] text-[var(--color-alert)] blink-soft">● 进行中</span>
              )}
              <span className="ml-auto text-[10px] text-[var(--color-text-soft)] tnum font-mono">
                {fmtClock(a.startTs)}
              </span>
            </div>
            <div className="text-[12px] text-[var(--color-text)] mt-1 leading-snug">{a.message}</div>
          </button>
        );
      })}
    </div>
  );
}
