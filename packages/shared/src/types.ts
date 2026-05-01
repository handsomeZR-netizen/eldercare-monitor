/**
 * 领域类型定义。前后端共用。
 * 平面坐标采用以左上角为原点的画布坐标系（x 向右、y 向下），单位：像素。
 */

export type ZoneType =
  | 'bedroom'
  | 'corridor'
  | 'bathroom'
  | 'lounge'
  | 'dining'
  | 'nurse_station'
  | 'entry';

export interface Zone {
  id: string;
  name: string;
  type: ZoneType;
  /** 多边形顶点序列；至少 3 个点。 */
  polygon: Array<[number, number]>;
  /** 区域中心点，用作寻路锚点 / 标签位置。 */
  anchor: [number, number];
  /** 仅 corridor 用：相邻区域 id 列表（用于走廊段相邻关系）。 */
  neighbors?: string[];
  /** 是否为走廊上的逻辑分段（用于徘徊统计）。 */
  segment?: boolean;
}

export interface FloorPlan {
  id: string;
  name: string;
  width: number;
  height: number;
  zones: Zone[];
  /** 寻路节点图：节点 id → 邻居 id 列表 + 节点坐标。 */
  graph: {
    nodes: Record<string, { x: number; y: number; zoneId: string }>;
    edges: Record<string, string[]>;
  };
}

export interface Resident {
  id: string;
  name: string;
  gender: 'M' | 'F';
  age: number;
  room: string; // bedroom zone id
  conditions: string[];
  emergencyContact: string;
  /** 行为档案：决定模拟器中的运动倾向。 */
  profile: ResidentProfile;
}

export type ResidentProfile =
  | 'normal'
  | 'active'        // 经常在公共区
  | 'sleepy'        // 大多在卧室
  | 'night_walker'  // 凌晨在走廊高频活动（潜在徘徊）
  | 'bath_linger'   // 卫生间停留偏长（潜在滞留）
  | 'lost';         // 找不到房间型（同走廊段往返）

export interface Position {
  residentId: string;
  x: number;
  y: number;
  zoneId: string;
  ts: number; // 模拟世界时间戳，毫秒
}

export type AlertKind = 'linger' | 'wander';
export type AlertSeverity = 'low' | 'mid' | 'high';

export interface AlertEvent {
  id: string;
  residentId: string;
  kind: AlertKind;
  zoneId: string;
  severity: AlertSeverity;
  startTs: number;
  endTs?: number;
  /** 描述性消息，例如「卫生间滞留 12 分钟」。 */
  message: string;
  /** 徘徊事件附带最近 N 分钟的轨迹片段，前端用于高亮。 */
  trail?: Array<{ x: number; y: number; ts: number }>;
}

/* ---------------- WebSocket 消息协议 ---------------- */

export type WsMessage =
  | { type: 'hello'; clockMs: number; speed: number; floor: string }
  | { type: 'tick'; clockMs: number; positions: Position[] }
  | { type: 'alert'; event: AlertEvent }
  | { type: 'alert.resolved'; id: string; endTs: number }
  | { type: 'speed'; speed: number }
  | { type: 'pong'; t: number };

export type ClientMessage =
  | { type: 'setSpeed'; speed: number }
  | { type: 'ping'; t: number };
