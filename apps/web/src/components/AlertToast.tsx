import { useEffect, useState } from 'react';
import type { AlertEvent } from '@eldercare/shared';
import { useLiveStore } from '../store/live';

interface ToastItem {
  id: string;
  ev: AlertEvent;
  bornAt: number;
}

const KIND_LABEL: Record<string, string> = { linger: '滞留预警', wander: '徘徊预警' };

export default function AlertToast() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const unsub = useLiveStore.subscribe((s, prev) => {
      if (s.recentAlerts !== prev.recentAlerts && s.recentAlerts[0]) {
        const newest = s.recentAlerts[0];
        if (!prev.recentAlerts[0] || prev.recentAlerts[0].id !== newest.id) {
          setItems((arr) => [
            ...arr.slice(-2),
            { id: newest.id, ev: newest, bornAt: Date.now() },
          ]);
        }
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setItems((arr) => arr.filter((it) => now - it.bornAt < 6000));
    }, 500);
    return () => clearInterval(timer);
  }, [items.length]);

  return (
    <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {items.map((it) => {
        const color =
          it.ev.severity === 'high'
            ? 'var(--color-alert)'
            : it.ev.severity === 'mid'
              ? 'var(--color-alert-2)'
              : 'var(--color-neon)';
        return (
          <div
            key={it.id}
            className="neon-panel px-4 py-3 min-w-[280px] max-w-[360px]"
            style={{
              boxShadow: `0 0 24px ${color}55, inset 0 0 0 1px ${color}55`,
            }}
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full pulse-alert" style={{ background: color }} />
              <span className="text-[11px] tracking-[0.2em] uppercase" style={{ color }}>
                {KIND_LABEL[it.ev.kind]}
              </span>
            </div>
            <div className="text-sm mt-1">{it.ev.message}</div>
          </div>
        );
      })}
    </div>
  );
}
