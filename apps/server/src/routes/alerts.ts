import { Hono } from 'hono';
import { activeAlerts } from '../detector';
import { recentAlerts } from '../alerts/log';

export const alerts = new Hono();

alerts.get('/alerts/active', (c) => c.json({ alerts: activeAlerts() }));
alerts.get('/alerts/recent', (c) => {
  const limit = Number(c.req.query('limit') ?? 200);
  return c.json({ alerts: recentAlerts(limit) });
});
