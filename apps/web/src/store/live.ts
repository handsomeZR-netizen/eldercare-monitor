import { create } from 'zustand';
import type { AlertEvent, FloorPlan, Position, Resident } from '@eldercare/shared';

interface LiveState {
  connected: boolean;
  clockMs: number;
  speed: number;
  floor: FloorPlan | null;
  residents: Resident[];
  positions: Map<string, Position>;
  /** 进行中（未 resolved）的告警 */
  activeAlerts: Map<string, AlertEvent>;
  /** 最近告警事件 ring（含已 resolved），上限 200 */
  recentAlerts: AlertEvent[];

  setConnected: (b: boolean) => void;
  setClock: (ms: number) => void;
  setSpeed: (s: number) => void;
  setFloor: (f: FloorPlan) => void;
  setResidents: (rs: Resident[]) => void;
  applyTick: (positions: Position[], clockMs: number) => void;
  pushAlert: (e: AlertEvent) => void;
  resolveAlert: (id: string, endTs: number) => void;
}

export const useLiveStore = create<LiveState>((set, get) => ({
  connected: false,
  clockMs: 0,
  speed: 1,
  floor: null,
  residents: [],
  positions: new Map(),
  activeAlerts: new Map(),
  recentAlerts: [],

  setConnected: (b) => set({ connected: b }),
  setClock: (ms) => set({ clockMs: ms }),
  setSpeed: (s) => {
    set({ speed: s });
    // 让外部 hook 接管发送 setSpeed
    window.dispatchEvent(new CustomEvent('eldercare:setSpeed', { detail: s }));
  },
  setFloor: (f) => set({ floor: f }),
  setResidents: (rs) => set({ residents: rs }),

  applyTick: (positions, clockMs) => {
    const next = new Map(get().positions);
    for (const p of positions) next.set(p.residentId, p);
    set({ positions: next, clockMs });
  },

  pushAlert: (e) => {
    const active = new Map(get().activeAlerts);
    active.set(e.id, e);
    const recent = [e, ...get().recentAlerts].slice(0, 200);
    set({ activeAlerts: active, recentAlerts: recent });
  },

  resolveAlert: (id, endTs) => {
    const active = new Map(get().activeAlerts);
    active.delete(id);
    const recent = get().recentAlerts.map((a) => (a.id === id ? { ...a, endTs } : a));
    set({ activeAlerts: active, recentAlerts: recent });
  },
}));
