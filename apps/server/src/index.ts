/**
 * 服务入口：组装 Hono 路由、挂 WebSocket、启动模拟器与检测器。
 */
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { WsMessage } from '@eldercare/shared';
import { Simulator } from './sim/simulator';
import { processTick } from './detector';
import { pushPositions } from './history/ring';
import { logAlert, resolveAlert } from './alerts/log';
import { broadcast, wsHandlers } from './ws';
import { residents } from './routes/residents';
import { playback } from './routes/playback';
import { heatmap } from './routes/heatmap';
import { alerts } from './routes/alerts';

const app = new Hono();

app.use('*', cors());

app.get('/api/health', (c) => c.json({ ok: true, ts: Date.now() }));
app.route('/api', residents);
app.route('/api', playback);
app.route('/api', heatmap);
app.route('/api', alerts);

const sim = new Simulator();

sim.onTick((positions, simNowMs) => {
  pushPositions(positions);
  const det = processTick(positions, simNowMs);
  for (const ev of det.fired) logAlert(ev);
  for (const r of det.resolved) resolveAlert(r.id, r.endTs);

  broadcast({ type: 'tick', clockMs: simNowMs, positions });
  for (const ev of det.fired) broadcast({ type: 'alert', event: ev });
  for (const r of det.resolved) broadcast({ type: 'alert.resolved', id: r.id, endTs: r.endTs });
});
sim.start();

const handlers = wsHandlers(sim);

const PORT = Number(process.env.PORT ?? 3000);

Bun.serve({
  port: PORT,
  fetch(req, server) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const ok = server.upgrade(req, { data: { id: crypto.randomUUID() } });
      if (ok) return undefined;
      return new Response('Upgrade failed', { status: 400 });
    }
    return app.fetch(req);
  },
  websocket: handlers,
});

console.log(`[eldercare-server] http://localhost:${PORT}`);
console.log(`[eldercare-server] ws://localhost:${PORT}/ws`);
