/**
 * 主模拟器：1 Hz 真实节拍，按 speed 倍率推进模拟世界时间。
 *
 *   - 维护每位老人的状态机：idle（在某节点停留）/ moving（沿路径前进）。
 *   - 每个 tick 更新位置并广播。
 *   - 调用 detector 进行徘徊/滞留判定，触发告警。
 */
import { FLOOR, zoneAt } from '../data/floor';
import { RESIDENTS } from '../data/residents';
import { SIM_START_HOUR } from '@eldercare/shared';
import type { Position, Resident } from '@eldercare/shared';
import { shortestPath, nodePos } from './pathing';
import { decideGoal, startNode } from './profiles';

/** 模拟世界中老人步速：像素 / 模拟秒 */
const STEP_PX_PER_SEC = 35;

interface ResidentState {
  resident: Resident;
  x: number;
  y: number;
  zoneId: string;
  path: string[];
  pathIdx: number;
  /** 抵达终点后再次决策的模拟时间（毫秒） */
  idleUntilMs: number;
  goalNode: string | null;
}

export class Simulator {
  /** 真实世界 tick 周期（毫秒） */
  readonly tickMs = 1000;

  /** 模拟世界起始时间：今天 09:00 */
  private simStartMs: number;
  /** 截至上次 tick 模拟世界时间（ms） */
  private simNowMs: number;
  /** 上次 tick 真实时间（ms），用于 dt 计算 */
  private lastRealMs: number = Date.now();
  /** 倍速：1×/5×/10×/30×/60× */
  private speed: number = 1;

  private states: Map<string, ResidentState> = new Map();
  private listeners: Array<(positions: Position[], simNowMs: number) => void> = [];

  constructor() {
    const today0 = new Date();
    today0.setHours(SIM_START_HOUR, 0, 0, 0);
    this.simStartMs = today0.getTime();
    this.simNowMs = this.simStartMs;
    this.initStates();
  }

  private initStates() {
    for (const r of RESIDENTS) {
      const startId = startNode(r);
      const np = nodePos(startId);
      this.states.set(r.id, {
        resident: r,
        x: np.x,
        y: np.y,
        zoneId: np.zoneId,
        path: [],
        pathIdx: 0,
        // 不同人首次决策错开 0~120 模拟秒，避免同时启动
        idleUntilMs: this.simStartMs + Math.random() * 120 * 1000,
        goalNode: null,
      });
    }
  }

  setSpeed(speed: number) {
    this.speed = Math.max(1, Math.min(60, speed | 0 || 1));
  }
  getSpeed() {
    return this.speed;
  }
  getClockMs() {
    return this.simNowMs;
  }

  onTick(fn: (positions: Position[], simNowMs: number) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((f) => f !== fn);
    };
  }

  /** 启动 setInterval 真实节拍。 */
  start() {
    this.lastRealMs = Date.now();
    setInterval(() => this.tick(), this.tickMs);
  }

  private tick() {
    const realNow = Date.now();
    const dtRealMs = realNow - this.lastRealMs;
    this.lastRealMs = realNow;
    const dtSimMs = dtRealMs * this.speed;
    this.simNowMs += dtSimMs;

    const dtSimSec = dtSimMs / 1000;
    const stepMax = STEP_PX_PER_SEC * dtSimSec;

    const positions: Position[] = [];

    for (const st of this.states.values()) {
      this.advanceOne(st, stepMax);
      positions.push({
        residentId: st.resident.id,
        x: Math.round(st.x * 10) / 10,
        y: Math.round(st.y * 10) / 10,
        zoneId: st.zoneId,
        ts: this.simNowMs,
      });
    }

    for (const fn of this.listeners) fn(positions, this.simNowMs);
  }

  private advanceOne(st: ResidentState, stepMax: number) {
    // 没有目标 / 抵达后停留中
    if (st.path.length === 0 || st.pathIdx >= st.path.length) {
      if (this.simNowMs >= st.idleUntilMs) this.assignNewGoal(st);
      else return;
    }

    // 沿当前段向下一节点移动
    let remaining = stepMax;
    while (remaining > 0 && st.pathIdx < st.path.length) {
      const targetNode = nodePos(st.path[st.pathIdx]!);
      const dx = targetNode.x - st.x;
      const dy = targetNode.y - st.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= remaining) {
        st.x = targetNode.x;
        st.y = targetNode.y;
        st.zoneId = targetNode.zoneId;
        remaining -= dist;
        st.pathIdx++;
      } else {
        const f = remaining / dist;
        st.x += dx * f;
        st.y += dy * f;
        // 走廊穿越也要尝试更新 zone（路过走廊段时 zone 应及时变）
        const z = zoneAt(st.x, st.y);
        if (z) st.zoneId = z.id;
        remaining = 0;
      }
    }

    if (st.pathIdx >= st.path.length) {
      // 抵达终点，进入 dwell
      // dwell 已在 assignNewGoal 时记录于 idleUntilMs
      st.path = [];
      st.pathIdx = 0;
    }
  }

  private currentNodeIdFor(st: ResidentState): string {
    // 找最近的图节点（小图遍历即可）
    let bestId = '';
    let bestD = Infinity;
    const nodes = FLOOR.graph.nodes;
    for (const id in nodes) {
      const n = nodes[id]!;
      const d = Math.hypot(n.x - st.x, n.y - st.y);
      if (d < bestD) {
        bestD = d;
        bestId = id;
      }
    }
    return bestId;
  }

  private assignNewGoal(st: ResidentState) {
    const hour = new Date(this.simNowMs).getHours();
    const goal = decideGoal(st.resident, hour);
    const fromId = this.currentNodeIdFor(st);
    const path = shortestPath(fromId, goal.node);
    st.path = path.length > 1 ? path.slice(1) : [];
    st.pathIdx = 0;
    st.goalNode = goal.node;
    // dwell 在 advance 抵达后才生效；为简化，提前累加：移动估时 + dwell
    const moveSec = this.estimatePathSec(path);
    st.idleUntilMs = this.simNowMs + (moveSec + goal.dwellSec) * 1000;
  }

  private estimatePathSec(path: string[]): number {
    if (path.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      const a = nodePos(path[i - 1]!);
      const b = nodePos(path[i]!);
      total += Math.hypot(a.x - b.x, a.y - b.y);
    }
    return total / STEP_PX_PER_SEC;
  }
}
