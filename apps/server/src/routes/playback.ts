import { Hono } from 'hono';
import { fetchRange } from '../history/ring';

export const playback = new Hono();

playback.get('/playback', (c) => {
  const residentId = c.req.query('residentId');
  const from = Number(c.req.query('from') ?? 0);
  const to = Number(c.req.query('to') ?? Date.now());
  if (!residentId) return c.json({ error: 'residentId required' }, 400);
  const trail = fetchRange(residentId, from, to);
  return c.json({ residentId, from, to, count: trail.length, trail });
});
