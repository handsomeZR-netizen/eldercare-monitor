import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Playback from './pages/Playback';
import Heatmap from './pages/Heatmap';
import { useLiveStream } from './hooks/useLiveStream';
import { useLiveStore } from './store/live';
import { useEffect } from 'react';

const NAV = [
  { path: '/', label: '监控大屏', end: true },
  { path: '/playback', label: '轨迹回放' },
  { path: '/heatmap', label: '热力分析' },
];

export default function App() {
  useLiveStream();
  const wsConnected = useLiveStore((s) => s.connected);
  const speed = useLiveStore((s) => s.speed);
  const clockMs = useLiveStore((s) => s.clockMs);
  const setSpeed = useLiveStore((s) => s.setSpeed);

  useEffect(() => {
    fetch('/api/floor')
      .then((r) => r.json())
      .then((d) => useLiveStore.getState().setFloor(d.floor));
    fetch('/api/residents')
      .then((r) => r.json())
      .then((d) => useLiveStore.getState().setResidents(d.residents));
  }, []);

  const clock = clockMs ? new Date(clockMs) : null;

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] grid-bg">
      <header className="relative h-14 flex items-center px-6 border-b border-[var(--color-grid)] bg-[rgba(10,14,39,0.85)] backdrop-blur scanline">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-[var(--color-neon)] to-[var(--color-neon-2)] grid place-items-center text-[var(--color-bg)] font-bold">
            E
          </div>
          <div>
            <div className="leading-tight font-semibold tracking-wide neon-text">
              智慧养老 · 安全监护平台
            </div>
            <div className="text-[10px] text-[var(--color-text-soft)] tracking-[0.2em]">
              ELDERCARE SAFETY MONITORING
            </div>
          </div>
        </div>

        <nav className="ml-10 flex items-center gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              end={n.end}
              className={({ isActive }) =>
                `px-4 py-1.5 text-sm rounded-md transition ${
                  isActive
                    ? 'bg-[rgba(0,229,255,0.12)] text-[var(--color-neon)] shadow-[inset_0_0_0_1px_rgba(0,229,255,0.3)]'
                    : 'text-[var(--color-text-dim)] hover:text-[var(--color-text)]'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[var(--color-text-soft)]">模拟时钟</span>
            <span className="tnum text-[var(--color-neon-2)] font-mono">
              {clock
                ? `${String(clock.getHours()).padStart(2, '0')}:${String(clock.getMinutes()).padStart(2, '0')}:${String(clock.getSeconds()).padStart(2, '0')}`
                : '--:--:--'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[var(--color-text-soft)] mr-1">倍速</span>
            {[1, 5, 10, 30, 60].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 text-[11px] rounded font-mono tnum transition ${
                  speed === s
                    ? 'bg-[var(--color-neon)] text-[var(--color-bg)]'
                    : 'bg-[rgba(0,229,255,0.06)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                wsConnected ? 'bg-[var(--color-neon-2)] pulse-dot' : 'bg-[var(--color-alert)] blink-soft'
              }`}
            />
            <span className="text-[var(--color-text-dim)]">
              {wsConnected ? '实时连接' : '重连中…'}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-hidden">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/playback" element={<Playback />} />
          <Route path="/heatmap" element={<Heatmap />} />
        </Routes>
      </main>
    </div>
  );
}
