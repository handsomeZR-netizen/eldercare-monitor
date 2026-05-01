import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NeonPanel from '../components/NeonPanel';
import TimelineScrubber from '../components/TimelineScrubber';
import { useLiveStore } from '../store/live';
import type { Resident } from '@eldercare/shared';

interface Trail {
  x: number;
  y: number;
  ts: number;
  zoneId: string;
}

const PROFILE_LABEL: Record<string, string> = {
  normal: '常规',
  active: '活跃',
  sleepy: '嗜睡',
  night_walker: '夜游',
  bath_linger: '卫生间长',
  lost: '迷路倾向',
};

export default function Playback() {
  const residents = useLiveStore((s) => s.residents);
  const floor = useLiveStore((s) => s.floor);
  const recent = useLiveStore((s) => s.recentAlerts);
  const clockMs = useLiveStore((s) => s.clockMs);

  const [params] = useSearchParams();
  const initialId = params.get('resident');
  const [selected, setSelected] = useState<string | null>(initialId);
  const [search, setSearch] = useState('');
  const [trail, setTrail] = useState<Trail[]>([]);
  const [windowMin, setWindowMin] = useState(60);
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);

  // 选中切换时使用 URL 参数同步
  useEffect(() => {
    if (initialId) setSelected(initialId);
  }, [initialId]);

  // 默认选第一个
  useEffect(() => {
    if (!selected && residents[0]) setSelected(residents[0].id);
  }, [residents, selected]);

  // 拉取轨迹
  const toTs = clockMs;
  const fromTs = toTs - windowMin * 60 * 1000;
  useEffect(() => {
    if (!selected || !toTs) return;
    fetch(`/api/playback?residentId=${selected}&from=${fromTs}&to=${toTs}`)
      .then((r) => r.json())
      .then((d) => {
        setTrail(d.trail);
        setCursor(toTs);
      });
  }, [selected, windowMin]);

  // 自动播放
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setCursor((c) => {
        const next = c + dt * speed * 6; // 时间窗内移动
        if (next > toTs) {
          setPlaying(false);
          return toTs;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed, toTs]);

  const filtered = useMemo<Resident[]>(() => {
    const k = search.trim();
    if (!k) return residents;
    return residents.filter(
      (r) => r.name.includes(k) || r.room.includes(k) || r.id.includes(k),
    );
  }, [residents, search]);

  const markers = useMemo(() => {
    if (!selected) return [];
    return recent
      .filter((a) => a.residentId === selected && a.startTs >= fromTs && a.startTs <= toTs)
      .map((a) => ({ ts: a.startTs, severity: a.severity }));
  }, [recent, selected, fromTs, toTs]);

  const trailUpToCursor = useMemo(
    () => trail.filter((t) => t.ts <= cursor),
    [trail, cursor],
  );
  const cursorPos = trailUpToCursor[trailUpToCursor.length - 1];

  return (
    <div className="h-full grid grid-cols-[280px_minmax(0,1fr)] gap-3 p-4">
      <NeonPanel title="老人列表" className="flex flex-col min-h-0" bodyClassName="flex-1 min-h-0 flex flex-col">
        <div className="px-3 py-2 border-b border-[rgba(0,229,255,0.1)]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索姓名 / 房号"
            className="w-full bg-[rgba(0,229,255,0.06)] border border-[rgba(0,229,255,0.18)] rounded px-2 py-1 text-xs text-[var(--color-text)] outline-none focus:border-[var(--color-neon)]"
          />
        </div>
        <div className="flex-1 overflow-auto">
          {filtered.map((r) => {
            const active = selected === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setSelected(r.id)}
                className={`w-full text-left px-3 py-2 border-b border-[rgba(0,229,255,0.06)] transition ${
                  active
                    ? 'bg-[rgba(0,229,255,0.12)] border-l-2 border-l-[var(--color-neon)]'
                    : 'hover:bg-[rgba(0,229,255,0.04)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[var(--color-neon)] text-sm">{r.name}</span>
                  <span className="text-[10px] text-[var(--color-text-soft)] font-mono">
                    {r.room.replace('r', '')}
                  </span>
                </div>
                <div className="text-[10px] text-[var(--color-text-soft)] mt-0.5 flex justify-between">
                  <span>{r.gender === 'M' ? '男' : '女'} · {r.age}</span>
                  <span className="text-[var(--color-neon-2)]">{PROFILE_LABEL[r.profile]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </NeonPanel>

      <div className="flex flex-col gap-3 min-h-0">
        <NeonPanel
          title={selected ? `轨迹回放 · ${residents.find((r) => r.id === selected)?.name ?? selected}` : '轨迹回放'}
          right={
            <div className="flex items-center gap-2">
              {[15, 60, 240, 1440].map((m) => (
                <button
                  key={m}
                  onClick={() => setWindowMin(m)}
                  className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                    windowMin === m
                      ? 'bg-[var(--color-neon)] text-[var(--color-bg)]'
                      : 'bg-[rgba(0,229,255,0.06)] text-[var(--color-text-dim)]'
                  }`}
                >
                  {m < 60 ? `${m}m` : `${m / 60}h`}
                </button>
              ))}
            </div>
          }
          className="flex-1 min-h-0 flex flex-col"
          bodyClassName="flex-1 min-h-0"
        >
          <div className="absolute inset-0 p-2">
            {floor && (
              <PlaybackSvg
                width={floor.width}
                height={floor.height}
                zones={floor.zones}
                trail={trail}
                trailUpTo={trailUpToCursor}
                cursorPos={cursorPos}
                markers={markers}
              />
            )}
          </div>
        </NeonPanel>

        <NeonPanel title="时间轴" className="flex-none">
          <TimelineScrubber
            fromTs={fromTs}
            toTs={toTs}
            value={cursor || toTs}
            onChange={(t) => {
              setPlaying(false);
              setCursor(t);
            }}
            markers={markers}
            playing={playing}
            onPlayToggle={() => setPlaying((p) => !p)}
            speed={speed}
            onSpeedChange={setSpeed}
          />
        </NeonPanel>
      </div>
    </div>
  );
}

function PlaybackSvg({
  width,
  height,
  zones,
  trail,
  trailUpTo,
  cursorPos,
  markers,
}: {
  width: number;
  height: number;
  zones: import('@eldercare/shared').Zone[];
  trail: Trail[];
  trailUpTo: Trail[];
  cursorPos?: Trail;
  markers: { ts: number; severity: string }[];
}) {
  const fullPath = trail.length > 1
    ? trail.map((t, i) => `${i === 0 ? 'M' : 'L'}${t.x} ${t.y}`).join(' ')
    : '';
  const upToPath = trailUpTo.length > 1
    ? trailUpTo.map((t, i) => `${i === 0 ? 'M' : 'L'}${t.x} ${t.y}`).join(' ')
    : '';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      <defs>
        <linearGradient id="trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(0,229,255,0.05)" />
          <stop offset="100%" stopColor="rgba(0,255,163,0.85)" />
        </linearGradient>
        <pattern id="grid2" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(0,229,255,0.05)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="url(#grid2)" />
      {zones.map((z) => {
        const points = z.polygon.map((p) => p.join(',')).join(' ');
        const stroke =
          z.type === 'corridor'
            ? 'rgba(124,92,255,0.25)'
            : z.type === 'bathroom'
              ? 'rgba(0,255,163,0.3)'
              : 'rgba(0,229,255,0.2)';
        return (
          <g key={z.id}>
            <polygon points={points} fill="rgba(255,255,255,0.015)" stroke={stroke} strokeWidth={1} />
            <text
              x={z.anchor[0]}
              y={z.anchor[1]}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontSize: 11, fill: 'rgba(203,213,225,0.35)' }}
            >
              {z.name}
            </text>
          </g>
        );
      })}
      {fullPath && (
        <path d={fullPath} stroke="rgba(0,229,255,0.18)" strokeWidth={2} fill="none" />
      )}
      {upToPath && (
        <path d={upToPath} stroke="url(#trail-grad)" strokeWidth={2.5} fill="none" />
      )}
      {markers.map((m, i) => {
        const t = trail.find((p) => p.ts >= m.ts);
        if (!t) return null;
        const color = m.severity === 'high' ? '#ff3b6b' : m.severity === 'mid' ? '#ff8b3a' : '#00e5ff';
        return (
          <circle key={i} cx={t.x} cy={t.y} r={6} fill="none" stroke={color} strokeWidth={1.5}>
            <animate attributeName="r" values="4;10;4" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
          </circle>
        );
      })}
      {cursorPos && (
        <g transform={`translate(${cursorPos.x} ${cursorPos.y})`}>
          <circle r={16} fill="rgba(0,255,163,0.18)" />
          <circle r={6} fill="#00ffa3" stroke="#fff" strokeWidth={1} />
        </g>
      )}
    </svg>
  );
}
