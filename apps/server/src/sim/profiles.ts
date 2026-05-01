/**
 * 行为档案：根据老人 profile + 当前模拟时间，决定下一目的地节点 id 与停留时长。
 *
 * 节点命名约定（见 data/floor.ts）：
 *   - 房间中心：r301..r308
 *   - 公共区中心：lounge / dining / nurse / bathN / bathS
 *   - 走廊段中心：cW / cM / cE
 */
import type { Resident } from '@eldercare/shared';

export interface Goal {
  node: string;
  /** 抵达后停留秒数（模拟世界时间）。 */
  dwellSec: number;
}

const PUBLIC = ['lounge', 'dining', 'nurse'] as const;
const BATHS = ['bathN', 'bathS'] as const;
const ROOMS = ['r301', 'r302', 'r303', 'r304', 'r305', 'r306', 'r307', 'r308'] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}
function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** 根据 resident & 当前小时(0-23) 选一个目标。 */
export function decideGoal(resident: Resident, hour: number): Goal {
  const home = resident.room;
  const profile = resident.profile;

  // 夜游：凌晨 0-6 点 + 21-23 点高频在走廊段间切换；其他时段也偶发
  if (profile === 'night_walker') {
    const isNight = hour < 6 || hour >= 21;
    const p = isNight ? 0.85 : 0.4;
    if (Math.random() < p) {
      const target = pick(['cW', 'cM', 'cE']);
      return { node: target, dwellSec: rand(15, 45) };
    }
  }

  // 找不到房间：高频在走廊段间往返；偶尔回到（错误的）房间或卫生间
  if (profile === 'lost') {
    const r = Math.random();
    if (r < 0.75) {
      const seg = pick(['cW', 'cM', 'cE']);
      return { node: seg, dwellSec: rand(10, 30) };
    }
    if (r < 0.9) {
      // 进错房间（不是自己的）
      const others = ROOMS.filter((id) => id !== home);
      return { node: pick(others), dwellSec: rand(40, 90) };
    }
    return { node: home, dwellSec: rand(60, 180) };
  }

  // 卫生间长滞留：选 bath 时停留时间显著加大
  const r = Math.random();
  if (profile === 'bath_linger' && r < 0.35) {
    return { node: pick(BATHS), dwellSec: rand(10 * 60, 18 * 60) };
  }

  // 嗜睡：极少离开
  if (profile === 'sleepy') {
    if (r < 0.85) return { node: home, dwellSec: rand(20 * 60, 50 * 60) };
    if (r < 0.95) return { node: pick(BATHS), dwellSec: rand(2 * 60, 5 * 60) };
    return { node: 'lounge', dwellSec: rand(10 * 60, 25 * 60) };
  }

  // 活跃：倾向公共区
  if (profile === 'active') {
    if (r < 0.55) {
      // 用餐时间倾向餐厅
      const meal = (hour >= 7 && hour <= 8) || (hour >= 11 && hour <= 12) || (hour >= 17 && hour <= 18);
      const target = meal ? 'dining' : pick(PUBLIC);
      return { node: target, dwellSec: rand(15 * 60, 35 * 60) };
    }
    if (r < 0.75) return { node: home, dwellSec: rand(10 * 60, 25 * 60) };
    return { node: pick(BATHS), dwellSec: rand(3 * 60, 6 * 60) };
  }

  // 正常档案
  // 用餐时间偏向餐厅
  const meal = (hour >= 7 && hour <= 8) || (hour >= 11 && hour <= 12) || (hour >= 17 && hour <= 18);
  if (meal && r < 0.7) {
    return { node: 'dining', dwellSec: rand(15 * 60, 30 * 60) };
  }
  if (r < 0.55) return { node: home, dwellSec: rand(15 * 60, 40 * 60) };
  if (r < 0.75) return { node: pick(PUBLIC), dwellSec: rand(10 * 60, 25 * 60) };
  if (r < 0.92) return { node: pick(BATHS), dwellSec: rand(2 * 60, 5 * 60) };
  return { node: home, dwellSec: rand(10 * 60, 20 * 60) };
}

/** 给老人分配一个起始位置（房间）。 */
export function startNode(resident: Resident): string {
  return resident.room;
}
