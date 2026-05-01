/**
 * 内存环形缓冲：保留最近 N 条位置样本（按老人分桶）。
 *
 * 演示版本：每位老人最多保留 6000 条样本。1 Hz × 60× = 60 sim秒/sec ≈ 100 分钟模拟时间。
 * 足够支撑回放、热力图与告警 trail。
 */
import type { Position } from '@eldercare/shared';

const PER_RESIDENT_CAP = 6000;

interface Entry {
  x: number;
  y: number;
  zoneId: string;
  ts: number;
}

const buckets = new Map<string, Entry[]>();

export function pushPositions(positions: Position[]) {
  for (const p of positions) {
    let arr = buckets.get(p.residentId);
    if (!arr) {
      arr = [];
      buckets.set(p.residentId, arr);
    }
    arr.push({ x: p.x, y: p.y, zoneId: p.zoneId, ts: p.ts });
    if (arr.length > PER_RESIDENT_CAP) arr.splice(0, arr.length - PER_RESIDENT_CAP);
  }
}

export function fetchTrail(residentId: string, sinceTs: number, untilTs: number) {
  const arr = buckets.get(residentId);
  if (!arr) return [];
  const out: Array<{ x: number; y: number; ts: number }> = [];
  for (let i = arr.length - 1; i >= 0; i--) {
    const e = arr[i]!;
    if (e.ts < sinceTs) break;
    if (e.ts <= untilTs) out.unshift({ x: e.x, y: e.y, ts: e.ts });
  }
  return out;
}

export function fetchRange(residentId: string, fromTs: number, toTs: number) {
  const arr = buckets.get(residentId);
  if (!arr) return [];
  const out: Entry[] = [];
  for (const e of arr) {
    if (e.ts >= fromTs && e.ts <= toTs) out.push(e);
  }
  return out;
}

export function allRecent(fromTs: number, toTs: number) {
  const out: Array<Entry & { residentId: string }> = [];
  for (const [rid, arr] of buckets.entries()) {
    for (const e of arr) {
      if (e.ts >= fromTs && e.ts <= toTs) out.push({ ...e, residentId: rid });
    }
  }
  return out;
}
