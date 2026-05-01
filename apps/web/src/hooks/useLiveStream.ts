import { useEffect, useRef } from 'react';
import type { ClientMessage, WsMessage } from '@eldercare/shared';
import { useLiveStore } from '../store/live';
import { beep } from '../lib/sound';

const WS_URL = (() => {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${location.host}/ws`;
})();

export function useLiveStream() {
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let alive = true;
    let retry = 0;

    function send(msg: ClientMessage) {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
    }

    function connect() {
      if (!alive) return;
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        retry = 0;
        useLiveStore.getState().setConnected(true);
      };
      ws.onclose = () => {
        useLiveStore.getState().setConnected(false);
        if (!alive) return;
        retry = Math.min(retry + 1, 6);
        setTimeout(connect, 500 * retry);
      };
      ws.onerror = () => {
        try {
          ws.close();
        } catch {}
      };
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data as string) as WsMessage;
        const s = useLiveStore.getState();
        switch (msg.type) {
          case 'hello':
            s.setClock(msg.clockMs);
            useLiveStore.setState({ speed: msg.speed });
            break;
          case 'tick':
            s.applyTick(msg.positions, msg.clockMs);
            break;
          case 'alert':
            s.pushAlert(msg.event);
            beep(msg.event.severity);
            break;
          case 'alert.resolved':
            s.resolveAlert(msg.id, msg.endTs);
            break;
          case 'speed':
            useLiveStore.setState({ speed: msg.speed });
            break;
        }
      };
    }
    connect();

    function onSetSpeed(e: Event) {
      const ev = e as CustomEvent<number>;
      send({ type: 'setSpeed', speed: ev.detail });
    }
    window.addEventListener('eldercare:setSpeed', onSetSpeed);

    const ping = setInterval(() => send({ type: 'ping', t: Date.now() }), 15000);

    return () => {
      alive = false;
      clearInterval(ping);
      window.removeEventListener('eldercare:setSpeed', onSetSpeed);
      try {
        wsRef.current?.close();
      } catch {}
    };
  }, []);
}
