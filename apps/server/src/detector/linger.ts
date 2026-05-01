/**
 * 滞留检测：在非走廊区域停留超过该区域类型阈值即触发。
 *
 * 进入 zone 时记录 enterTs；每次 tick 检查停留时长是否越过阈值；
 * 离开 zone 时若有进行中告警，标记 resolved。
 */
import type { AlertEvent, Position, Zone } from '@eldercare/shared';
import { severityFromRatio } from '@eldercare/shared';
import { THRESHOLDS } from './thresholds';
import { FLOOR } from '../data/floor';
import { RESIDENTS } from '../data/residents';

const zoneById = new Map(FLOOR.zones.map((z) => [z.id, z] as const));
const residentById = new Map(RESIDENTS.map((r) => [r.id, r] as const));

interface ZoneStay {
  zoneId: string;
  enterTs: number;
  /** 已为本次停留触发过的告警 id（同次停留只触发一次） */
  firedAlertId?: string;
}

const stays = new Map<string, ZoneStay>(); // residentId → 当前停留
const cooldowns = new Map<string, number>(); // `${residentId}|${kind}|${zoneId}` → 解冻 ts

function cooldownKey(rid: string, zoneId: string) {
  return `${rid}|linger|${zoneId}`;
}

function genId(rid: string, zoneId: string, ts: number) {
  return `L-${rid}-${zoneId}-${ts}`;
}

/**
 * 处理一帧位置；返回本帧新增 / 解除的告警事件。
 */
export function processLingerTick(
  positions: Position[],
  simNowMs: number,
): { fired: AlertEvent[]; resolved: { id: string; endTs: number }[] } {
  const fired: AlertEvent[] = [];
  const resolved: { id: string; endTs: number }[] = [];

  for (const p of positions) {
    const z = zoneById.get(p.zoneId);
    if (!z) continue;

    // 走廊不参与 linger 判定
    if (z.type === 'corridor') {
      const prev = stays.get(p.residentId);
      if (prev) {
        if (prev.firedAlertId) {
          resolved.push({ id: prev.firedAlertId, endTs: p.ts });
        }
        stays.delete(p.residentId);
      }
      continue;
    }

    const prev = stays.get(p.residentId);
    if (!prev || prev.zoneId !== p.zoneId) {
      // 进入新 zone
      if (prev?.firedAlertId) {
        resolved.push({ id: prev.firedAlertId, endTs: p.ts });
      }
      stays.set(p.residentId, { zoneId: p.zoneId, enterTs: p.ts });
      continue;
    }

    // 同 zone 持续停留
    const stayedSec = (p.ts - prev.enterTs) / 1000;
    const threshold = THRESHOLDS.linger[z.type];
    if (!prev.firedAlertId && stayedSec >= threshold) {
      // 冷却检查
      const ck = cooldownKey(p.residentId, p.zoneId);
      const ckTs = cooldowns.get(ck) ?? 0;
      if (simNowMs < ckTs) continue;

      const ratio = stayedSec / threshold;
      const severity = severityFromRatio(ratio);
      const minutes = Math.floor(stayedSec / 60);
      const id = genId(p.residentId, p.zoneId, p.ts);
      const resident = residentById.get(p.residentId);
      const ev: AlertEvent = {
        id,
        residentId: p.residentId,
        kind: 'linger',
        zoneId: p.zoneId,
        severity,
        startTs: prev.enterTs,
        message: `${resident?.name ?? p.residentId} 在 ${z.name} 停留 ${minutes} 分钟`,
      };
      prev.firedAlertId = id;
      fired.push(ev);
      cooldowns.set(ck, simNowMs + THRESHOLDS.cooldownSec * 1000);
    }
  }

  return { fired, resolved };
}
