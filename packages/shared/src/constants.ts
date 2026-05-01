import type { ZoneType, AlertSeverity } from './types';

/**
 * 各类型区域的滞留判定阈值（单位：秒，模拟世界时间）。
 * 数值依据养老院常见护理经验（卧室白天>1h 算异常；卫生间>8min 需关注；
 * 走廊单点>5min 多为停滞或迷路）。
 */
export const LINGER_THRESHOLDS_SEC: Record<ZoneType, number> = {
  bedroom: 60 * 60,        // 60 min（白天）
  bathroom: 8 * 60,        // 8 min
  corridor: 5 * 60,        // 5 min
  lounge: 90 * 60,         // 90 min
  dining: 60 * 60,         // 60 min
  nurse_station: 30 * 60,
  entry: 3 * 60,
};

/** 徘徊判定：滑动窗口长度（秒） */
export const WANDER_WINDOW_SEC = 10 * 60;
/** 徘徊判定：窗口内同一走廊段穿越次数阈值 */
export const WANDER_CROSSINGS = 4;
/** 同 (resident, kind, zone) 告警冷却（秒） */
export const ALERT_COOLDOWN_SEC = 90;

/** 严重程度分档：超出阈值的比例 */
export function severityFromRatio(ratio: number): AlertSeverity {
  if (ratio >= 2.5) return 'high';
  if (ratio >= 1.5) return 'mid';
  return 'low';
}

/** 模拟时钟支持的倍速。 */
export const SPEED_PRESETS = [1, 5, 10, 30, 60] as const;
export type Speed = (typeof SPEED_PRESETS)[number];

/** 默认楼层 id */
export const DEFAULT_FLOOR_ID = 'F1';

/** 模拟世界起始时刻：白天 09:00，便于演示日间场景。 */
export const SIM_START_HOUR = 9;
