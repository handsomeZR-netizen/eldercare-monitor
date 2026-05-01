/**
 * 一层楼平面定义。坐标系：左上为原点，x 向右，y 向下，单位像素。
 */
import type { FloorPlan, Zone } from '@eldercare/shared';

const W = 1200;
const H = 720;

function rect(x1: number, y1: number, x2: number, y2: number): Array<[number, number]> {
  return [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ];
}
function center(x1: number, y1: number, x2: number, y2: number): [number, number] {
  return [(x1 + x2) / 2, (y1 + y2) / 2];
}

// 顶部卧室带 y=40..220
const topRoomY = [40, 220] as const;
// 底部卧室带 y=420..600
const botRoomY = [420, 600] as const;
// 走廊带 y=240..400
const corY = [240, 400] as const;

const zones: Zone[] = [
  // 顶部卧室
  { id: 'r301', name: '301 房间', type: 'bedroom', polygon: rect(60, topRoomY[0], 220, topRoomY[1]), anchor: center(60, topRoomY[0], 220, topRoomY[1]) },
  { id: 'r302', name: '302 房间', type: 'bedroom', polygon: rect(240, topRoomY[0], 400, topRoomY[1]), anchor: center(240, topRoomY[0], 400, topRoomY[1]) },
  { id: 'r303', name: '303 房间', type: 'bedroom', polygon: rect(420, topRoomY[0], 580, topRoomY[1]), anchor: center(420, topRoomY[0], 580, topRoomY[1]) },
  { id: 'r304', name: '304 房间', type: 'bedroom', polygon: rect(600, topRoomY[0], 760, topRoomY[1]), anchor: center(600, topRoomY[0], 760, topRoomY[1]) },
  { id: 'bathN', name: '北卫生间', type: 'bathroom', polygon: rect(780, topRoomY[0], 900, topRoomY[1]), anchor: center(780, topRoomY[0], 900, topRoomY[1]) },
  { id: 'lounge', name: '休闲厅', type: 'lounge', polygon: rect(920, 40, 1180, 400), anchor: [1050, 220] },

  // 走廊三段（用于徘徊统计）
  { id: 'corW', name: '西段走廊', type: 'corridor', polygon: rect(40, corY[0], 400, corY[1]), anchor: [220, 320], segment: true, neighbors: ['corM'] },
  { id: 'corM', name: '中段走廊', type: 'corridor', polygon: rect(400, corY[0], 760, corY[1]), anchor: [580, 320], segment: true, neighbors: ['corW', 'corE'] },
  { id: 'corE', name: '东段走廊', type: 'corridor', polygon: rect(760, corY[0], 920, corY[1]), anchor: [840, 320], segment: true, neighbors: ['corM'] },

  // 底部卧室
  { id: 'r305', name: '305 房间', type: 'bedroom', polygon: rect(60, botRoomY[0], 220, botRoomY[1]), anchor: center(60, botRoomY[0], 220, botRoomY[1]) },
  { id: 'r306', name: '306 房间', type: 'bedroom', polygon: rect(240, botRoomY[0], 400, botRoomY[1]), anchor: center(240, botRoomY[0], 400, botRoomY[1]) },
  { id: 'r307', name: '307 房间', type: 'bedroom', polygon: rect(420, botRoomY[0], 580, botRoomY[1]), anchor: center(420, botRoomY[0], 580, botRoomY[1]) },
  { id: 'r308', name: '308 房间', type: 'bedroom', polygon: rect(600, botRoomY[0], 760, botRoomY[1]), anchor: center(600, botRoomY[0], 760, botRoomY[1]) },
  { id: 'bathS', name: '南卫生间', type: 'bathroom', polygon: rect(780, botRoomY[0], 900, botRoomY[1]), anchor: center(780, botRoomY[0], 900, botRoomY[1]) },
  { id: 'dining', name: '餐厅', type: 'dining', polygon: rect(920, 420, 1180, 680), anchor: [1050, 550] },

  // 护士站 + 入口
  { id: 'nurse', name: '护士站', type: 'nurse_station', polygon: rect(60, 620, 380, 700), anchor: [220, 660] },
  { id: 'entry', name: '入口', type: 'entry', polygon: rect(0, 290, 40, 350), anchor: [20, 320] },
];

// 寻路节点：每个房间一个门口节点（贴近走廊），加走廊三段中心节点。
const nodes = {
  // 顶部门口
  d301: { x: 140, y: 240, zoneId: 'r301' },
  d302: { x: 320, y: 240, zoneId: 'r302' },
  d303: { x: 500, y: 240, zoneId: 'r303' },
  d304: { x: 680, y: 240, zoneId: 'r304' },
  dBathN: { x: 840, y: 240, zoneId: 'bathN' },
  dLounge: { x: 920, y: 320, zoneId: 'lounge' },

  // 走廊段中心
  cW: { x: 220, y: 320, zoneId: 'corW' },
  cM: { x: 580, y: 320, zoneId: 'corM' },
  cE: { x: 840, y: 320, zoneId: 'corE' },

  // 底部门口
  d305: { x: 140, y: 400, zoneId: 'r305' },
  d306: { x: 320, y: 400, zoneId: 'r306' },
  d307: { x: 500, y: 400, zoneId: 'r307' },
  d308: { x: 680, y: 400, zoneId: 'r308' },
  dBathS: { x: 840, y: 400, zoneId: 'bathS' },
  dDining: { x: 920, y: 480, zoneId: 'dining' },

  dNurse: { x: 220, y: 620, zoneId: 'nurse' },
  dEntry: { x: 40, y: 320, zoneId: 'entry' },

  // 房间内的中心点（结束节点）
  r301: { x: 140, y: 130, zoneId: 'r301' },
  r302: { x: 320, y: 130, zoneId: 'r302' },
  r303: { x: 500, y: 130, zoneId: 'r303' },
  r304: { x: 680, y: 130, zoneId: 'r304' },
  bathN: { x: 840, y: 130, zoneId: 'bathN' },
  lounge: { x: 1050, y: 220, zoneId: 'lounge' },
  r305: { x: 140, y: 510, zoneId: 'r305' },
  r306: { x: 320, y: 510, zoneId: 'r306' },
  r307: { x: 500, y: 510, zoneId: 'r307' },
  r308: { x: 680, y: 510, zoneId: 'r308' },
  bathS: { x: 840, y: 510, zoneId: 'bathS' },
  dining: { x: 1050, y: 550, zoneId: 'dining' },
  nurse: { x: 220, y: 660, zoneId: 'nurse' },
  entry: { x: 20, y: 320, zoneId: 'entry' },
};

const edges: Record<string, string[]> = {
  // 走廊主链
  cW: ['cM', 'd301', 'd302', 'd305', 'd306', 'dEntry'],
  cM: ['cW', 'cE', 'd303', 'd304', 'd307', 'd308'],
  cE: ['cM', 'dBathN', 'dBathS', 'dLounge', 'dDining'],

  // 房间门口 ←→ 走廊段
  d301: ['cW', 'r301'],
  d302: ['cW', 'r302'],
  d305: ['cW', 'r305'],
  d306: ['cW', 'r306'],
  d303: ['cM', 'r303'],
  d304: ['cM', 'r304'],
  d307: ['cM', 'r307'],
  d308: ['cM', 'r308'],
  dBathN: ['cE', 'bathN'],
  dBathS: ['cE', 'bathS'],
  dLounge: ['cE', 'lounge'],
  dDining: ['cE', 'dining'],
  dEntry: ['cW', 'entry'],
  dNurse: ['cW', 'nurse'],

  // 房间内中心 ←→ 门
  r301: ['d301'],
  r302: ['d302'],
  r303: ['d303'],
  r304: ['d304'],
  bathN: ['dBathN'],
  lounge: ['dLounge'],
  r305: ['d305'],
  r306: ['d306'],
  r307: ['d307'],
  r308: ['d308'],
  bathS: ['dBathS'],
  dining: ['dDining'],
  nurse: ['dNurse'],
  entry: ['dEntry'],
};

// 护士站节点接到走廊：补充 cW 邻居
edges.cW.push('dNurse');

export const FLOOR: FloorPlan = {
  id: 'F1',
  name: '一楼',
  width: W,
  height: H,
  zones,
  graph: { nodes, edges },
};

/** 给定 (x, y) 找到所属 zone（粗略：用包围矩形测试）。 */
export function zoneAt(x: number, y: number): Zone | undefined {
  for (const z of zones) {
    const xs = z.polygon.map((p) => p[0]);
    const ys = z.polygon.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    if (x >= minX && x <= maxX && y >= minY && y <= maxY) return z;
  }
  return undefined;
}
