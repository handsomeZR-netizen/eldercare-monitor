/**
 * WebSocket 广播器。基于 Bun 原生 WebSocket（通过 Hono `upgrade`）。
 */
import type { ServerWebSocket } from 'bun';
import type { ClientMessage, WsMessage } from '@eldercare/shared';
import { Simulator } from './sim/simulator';

interface Client {
  ws: ServerWebSocket<ClientData>;
}
interface ClientData {
  id: string;
}

const clients = new Set<ServerWebSocket<ClientData>>();

export function broadcast(msg: WsMessage) {
  const text = JSON.stringify(msg);
  for (const ws of clients) {
    try {
      ws.send(text);
    } catch {
      /* ignore */
    }
  }
}

export function wsHandlers(sim: Simulator) {
  return {
    open(ws: ServerWebSocket<ClientData>) {
      clients.add(ws);
      const hello: WsMessage = {
        type: 'hello',
        clockMs: sim.getClockMs(),
        speed: sim.getSpeed(),
        floor: 'F1',
      };
      ws.send(JSON.stringify(hello));
    },
    close(ws: ServerWebSocket<ClientData>) {
      clients.delete(ws);
    },
    message(ws: ServerWebSocket<ClientData>, raw: string | Buffer) {
      try {
        const msg = JSON.parse(typeof raw === 'string' ? raw : raw.toString()) as ClientMessage;
        if (msg.type === 'setSpeed') {
          sim.setSpeed(msg.speed);
          broadcast({ type: 'speed', speed: sim.getSpeed() });
        } else if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', t: msg.t } satisfies WsMessage));
        }
      } catch {
        /* ignore malformed */
      }
    },
  };
}
