import { useEffect, useRef, useState } from 'react';

interface Marker {
  ts: number;
  severity: 'low' | 'mid' | 'high';
}

interface Props {
  fromTs: number;
  toTs: number;
  value: number;
  onChange: (ts: number) => void;
  markers?: Marker[];
  playing?: boolean;
  onPlayToggle?: () => void;
  speed?: number;
  onSpeedChange?: (s: number) => void;
}

const SEV_COLOR = { high: '#ff3b6b', mid: '#ff8b3a', low: '#00e5ff' } as const;

export default function TimelineScrubber({
  fromTs,
  toTs,
  value,
  onChange,
  markers = [],
  playing,
  onPlayToggle,
  speed = 1,
  onSpeedChange,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const span = Math.max(1, toTs - fromTs);
  const ratio = Math.min(1, Math.max(0, (value - fromTs) / span));

  function handleMove(e: { clientX: number }) {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    onChange(fromTs + f * span);
  }

  useEffect(() => {
    if (!dragging) return;
    const move = (e: MouseEvent) => handleMove(e);
    const up = () => setDragging(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [dragging]);

  const fmt = (ts: number) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  return (
    <div className="px-4 py-3 flex items-center gap-3 select-none">
      <button
        onClick={onPlayToggle}
        className="w-9 h-9 grid place-items-center rounded-md bg-[rgba(0,229,255,0.12)] hover:bg-[rgba(0,229,255,0.22)] text-[var(--color-neon)] transition"
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 5v14l12-7z" />
          </svg>
        )}
      </button>

      <div className="flex items-center gap-1">
        {[1, 2, 5, 10].map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange?.(s)}
            className={`px-2 py-0.5 text-[10px] rounded font-mono tnum transition ${
              speed === s
                ? 'bg-[var(--color-neon)] text-[var(--color-bg)]'
                : 'bg-[rgba(0,229,255,0.06)] text-[var(--color-text-dim)]'
            }`}
          >
            {s}×
          </button>
        ))}
      </div>

      <div className="flex-1 mx-2">
        <div
          ref={trackRef}
          className="relative h-8 rounded bg-[rgba(0,229,255,0.05)] cursor-pointer"
          onMouseDown={(e) => {
            setDragging(true);
            handleMove(e);
          }}
        >
          {/* progress */}
          <div
            className="absolute left-0 top-0 bottom-0 rounded"
            style={{
              width: `${ratio * 100}%`,
              background: 'linear-gradient(90deg, rgba(0,229,255,0.18), rgba(0,255,163,0.22))',
            }}
          />
          {/* markers */}
          {markers.map((m, i) => {
            const f = (m.ts - fromTs) / span;
            if (f < 0 || f > 1) return null;
            return (
              <span
                key={i}
                className="absolute top-1 bottom-1 w-[2px]"
                style={{
                  left: `${f * 100}%`,
                  background: SEV_COLOR[m.severity],
                  boxShadow: `0 0 6px ${SEV_COLOR[m.severity]}`,
                }}
              />
            );
          })}
          {/* handle */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-6 rounded-sm bg-[var(--color-neon)]"
            style={{
              left: `calc(${ratio * 100}% - 6px)`,
              boxShadow: '0 0 10px var(--color-neon)',
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-[var(--color-text-soft)] mt-1 font-mono tnum">
          <span>{fmt(fromTs)}</span>
          <span className="text-[var(--color-neon)]">{fmt(value)}</span>
          <span>{fmt(toTs)}</span>
        </div>
      </div>
    </div>
  );
}
