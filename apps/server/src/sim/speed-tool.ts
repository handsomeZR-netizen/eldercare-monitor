/**
 * 一次性脚本：通过 WebSocket 把模拟器倍速调到指定值。
 * 用法：bun run src/sim/speed-tool.ts 30
 */
const speed = Number(process.argv[2] ?? 10);
const url = process.env.WS_URL ?? 'ws://localhost:3000/ws';

const ws = new WebSocket(url);
ws.addEventListener('open', () => {
  ws.send(JSON.stringify({ type: 'setSpeed', speed }));
  console.log(`[speed-tool] sent setSpeed=${speed}`);
  setTimeout(() => ws.close(), 200);
});
ws.addEventListener('error', (e) => {
  console.error('[speed-tool] error', e);
  process.exit(1);
});
ws.addEventListener('close', () => process.exit(0));
