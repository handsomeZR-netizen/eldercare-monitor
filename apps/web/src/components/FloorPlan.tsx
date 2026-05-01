import { useMemo, useRef, useState } from 'react';
import type { FloorPlan, Resident, Zone } from '@eldercare/shared';
import { useLiveStore } from '../store/live';

const ZONE_FILL: Record<Zone['type'], string> = {
  bedroom: 'rgba(0, 229, 255, 0.05)',
  corridor: 'rgba(124, 92, 255, 0.07)',
  bathroom: 'rgba(0, 255, 163, 0.06)',
  lounge: 'rgba(255, 139, 58, 0.05)',
  dining: 'rgba(255, 139, 58, 0.07)',
  nurse_station: 'rgba(0, 255, 163, 0.08)',
  entry: 'rgba(255, 255, 255, 0.04)',
};
const ZONE_STROKE: Record<Zone['type'], string> = {
  bedroom: 'rgba(0, 229, 255, 0.35)',
  corridor: 'rgba(124, 92, 255, 0.45)',
  bathroom: 'rgba(0, 255, 163, 0.45)',
  lounge: 'rgba(255, 139, 58, 0.45)',
  dining: 'rgba(255, 139, 58, 0.5)',
  nurse_station: 'rgba(0, 255, 163, 0.55)',
  entry: 'rgba(255, 255, 255, 0.3)',
};

interface Props {
  /** 高亮老人 id（可多选）—— 渲染轨迹片段时传入 */
  highlightTrails?: Map<string, Array<{ x: number; y: number }>>;
  /** 强制选中 (不依赖 hover) */
  selectedResidentId?: string | null;
}

export default function FloorPlanView({ highlightTrails, selectedResidentId }: Props) {
  const floor = useLiveStore((s) => s.floor);
  const residents = useLiveStore((s) => s.residents);
  const positions = useLiveStore((s) => s.positions);
  const activeAlerts = useLiveStore((s) => s.activeAlerts);

  const [hover, setHover] = useState<{ residentId: string; x: number; y: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const residentMap = useMemo(() => new Map(residents.map((r) => [r.id, r])), [residents]);
  const alertingResidents = useMemo(() => {
    const set = new Map<string, 'linger' | 'wander'>();
    for (const a of activeAlerts.values()) set.set(a.residentId, a.kind);
    return set;
  }, [activeAlerts]);

  if (!floor) {
    return (
      <div className="grid place-items-center h-full text-[var(--color-text-soft)] text-xs">
        正在加载楼层数据…
      </div>
    );
  }

  const { width: W, height: H, zones } = floor;

  return (
    <div ref={wrapRef} className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block"
      >
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(0,229,255,0.06)" strokeWidth="1" />
          </pattern>
          <radialGradient id="dot-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,229,255,0.55)" />
            <stop offset="100%" stopColor="rgba(0,229,255,0)" />
          </radialGradient>
          <radialGradient id="dot-glow-alert" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,59,107,0.7)" />
            <stop offset="100%" stopColor="rgba(255,59,107,0)" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="url(#grid)" />

        {/* 区域 */}
        {zones.map((z) => {
          const points = z.polygon.map((p) => p.join(',')).join(' ');
          return (
            <g key={z.id}>
              <polygon
                points={points}
                fill={ZONE_FILL[z.type]}
                stroke={ZONE_STROKE[z.type]}
                strokeWidth={1.2}
              />
              <text
                x={z.anchor[0]}
                y={z.anchor[1]}
                textAnchor="middle"
                dominantBaseline="middle"
                className="select-none"
                style={{
                  fontSize: 13,
                  fill:
                    z.type === 'bedroom'
                      ? 'rgba(203,213,225,0.55)'
                      : z.type === 'corridor'
                        ? 'rgba(124,92,255,0.7)'
                        : 'rgba(0,255,163,0.7)',
                  letterSpacing: '0.08em',
                }}
              >
                {z.name}
              </text>
            </g>
          );
        })}

        {/* 高亮轨迹（徘徊 alert 关联） */}
        {highlightTrails &&
          [...highlightTrails.entries()].map(([rid, trail]) => {
            if (trail.length < 2) return null;
            const d = trail.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
            return (
              <path
                key={`trail-${rid}`}
                d={d}
                stroke="rgba(255,59,107,0.6)"
                strokeWidth={2}
                fill="none"
                strokeDasharray="6 4"
              />
            );
          })}

        {/* 老人光点 */}
        {[...positions.values()].map((p) => {
          const r = residentMap.get(p.residentId);
          const isAlert = alertingResidents.has(p.residentId);
          const isSelected = selectedResidentId === p.residentId;
          const color = isAlert ? '#ff3b6b' : '#00e5ff';
          return (
            <g
              key={p.residentId}
              transform={`translate(${p.x} ${p.y})`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={(e) => {
                const rect = wrapRef.current?.getBoundingClientRect();
                setHover({
                  residentId: p.residentId,
                  x: e.clientX - (rect?.left ?? 0),
                  y: e.clientY - (rect?.top ?? 0),
                });
              }}
              onMouseLeave={() => setHover(null)}
            >
              <circle r={18} fill={isAlert ? 'url(#dot-glow-alert)' : 'url(#dot-glow)'} />
              <circle
                r={5}
                fill={color}
                stroke={isSelected ? '#fff' : 'rgba(255,255,255,0.55)'}
                strokeWidth={isSelected ? 1.5 : 0.8}
              />
              {isAlert && (
                <circle r={9} fill="none" stroke={color} strokeWidth={1} opacity={0.9}>
                  <animate
                    attributeName="r"
                    values="6;14;6"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.9;0.1;0.9"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              {r && (
                <text
                  y={-12}
                  textAnchor="middle"
                  style={{
                    fontSize: 10,
                    fill: 'rgba(203,213,225,0.7)',
                    pointerEvents: 'none',
                  }}
                >
                  {r.name.slice(0, 3)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hover && residentMap.get(hover.residentId) && (
        <Tooltip resident={residentMap.get(hover.residentId)!} x={hover.x} y={hover.y} />
      )}
    </div>
  );
}

function Tooltip({ resident, x, y }: { resident: Resident; x: number; y: number }) {
  return (
    <div
      className="pointer-events-none absolute z-10 neon-panel px-3 py-2 text-xs min-w-[180px]"
      style={{ left: x + 18, top: y + 10 }}
    >
      <div className="flex items-center gap-2">
        <div className="text-[var(--color-neon)] font-medium text-sm">{resident.name}</div>
        <div className="text-[10px] text-[var(--color-text-soft)]">
          {resident.gender === 'M' ? '男' : '女'} · {resident.age} 岁
        </div>
      </div>
      <div className="text-[10px] text-[var(--color-text-soft)] mt-1">房号 · {resident.room.replace('r', '')}</div>
      <div className="text-[10px] text-[var(--color-text-dim)] mt-0.5">
        慢病：{resident.conditions.join('、') || '无'}
      </div>
      <div className="text-[10px] text-[var(--color-text-soft)] mt-0.5">
        紧急联系人：{resident.emergencyContact}
      </div>
      <div className="text-[10px] text-[var(--color-neon-2)] mt-0.5 uppercase tracking-wider">
        档案 · {resident.profile}
      </div>
    </div>
  );
}
