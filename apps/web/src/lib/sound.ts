/**
 * WebAudio 蜂鸣：根据告警严重度发出不同频率短音。
 * 用户首次交互前浏览器会阻塞 AudioContext，所以延迟到第一次调用时再创建。
 */
import type { AlertSeverity } from '@eldercare/shared';

let ctx: AudioContext | null = null;
function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ctx;
}

export function beep(severity: AlertSeverity = 'mid') {
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});

  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  const freq = severity === 'high' ? 880 : severity === 'mid' ? 660 : 520;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18, c.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.32);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.34);
}
