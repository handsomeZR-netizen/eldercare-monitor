/**
 * 按需聚合热力图：基于 ring 缓冲在指定时间窗内做 2D 网格计数。
 * 输出：{ cols, rows, cell, max, data: number[] }
 */
import { allRecent } from './ring';
import { FLOOR } from '../data/floor';

const CELL = 24; // px

export function computeHeatmap(fromTs: number, toTs: number) {
  const cols = Math.ceil(FLOOR.width / CELL);
  const rows = Math.ceil(FLOOR.height / CELL);
  const data = new Array(cols * rows).fill(0);

  const samples = allRecent(fromTs, toTs);
  for (const s of samples) {
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(s.x / CELL)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(s.y / CELL)));
    data[cy * cols + cx] += 1;
  }
  let max = 0;
  for (const v of data) if (v > max) max = v;
  return { cols, rows, cell: CELL, max, data };
}
