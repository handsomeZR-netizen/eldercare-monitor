import { Hono } from 'hono';
import { computeHeatmap } from '../history/heatmap';

export const heatmap = new Hono();

heatmap.get('/heatmap', (c) => {
  const to = Number(c.req.query('to') ?? Date.now());
  const windowSec = Number(c.req.query('windowSec') ?? 3600);
  const from = to - windowSec * 1000;
  const result = computeHeatmap(from, to);
  return c.json({ from, to, ...result });
});
