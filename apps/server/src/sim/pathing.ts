/**
 * 节点图最短路径（BFS，边权一致）。节点数量较小（约 30），无需 A*。
 */
import { FLOOR } from '../data/floor';

const { graph } = FLOOR;

export function shortestPath(from: string, to: string): string[] {
  if (from === to) return [from];
  const visited = new Set<string>([from]);
  const prev = new Map<string, string>();
  const q: string[] = [from];

  while (q.length) {
    const cur = q.shift()!;
    const neighbors = graph.edges[cur] ?? [];
    for (const n of neighbors) {
      if (visited.has(n)) continue;
      visited.add(n);
      prev.set(n, cur);
      if (n === to) {
        const path: string[] = [n];
        let p = cur;
        while (p !== from) {
          path.unshift(p);
          p = prev.get(p)!;
        }
        path.unshift(from);
        return path;
      }
      q.push(n);
    }
  }
  return [];
}

export function nodePos(id: string): { x: number; y: number; zoneId: string } {
  const n = graph.nodes[id];
  if (!n) throw new Error(`unknown node: ${id}`);
  return n;
}
