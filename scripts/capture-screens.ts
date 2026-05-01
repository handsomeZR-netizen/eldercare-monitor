/**
 * 截图采集器：访问开发服务器 (http://localhost:5173)，按预设场景截 PNG。
 * 用法：先 `bun run dev` 启动前后端，然后另开终端 `bun run docs:capture`。
 *
 * 输出：docs/screenshots/*.png
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer, { type Page } from 'puppeteer';
import { ROOT } from './source-config';

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173';
const VIEWPORT = { width: 1600, height: 900, deviceScaleFactor: 2 };
const OUT_DIR = path.join(ROOT, 'docs', 'screenshots');

async function setSpeedViaWs(speed: number) {
  return new Promise<void>((resolve, reject) => {
    const ws = new WebSocket('ws://localhost:3000/ws');
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'setSpeed', speed }));
      setTimeout(() => {
        try { ws.close(); } catch {}
        resolve();
      }, 200);
    });
    ws.addEventListener('error', (e) => reject(e));
  });
}

async function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function shoot(page: Page, name: string, fullPage = false) {
  const out = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: out, fullPage });
  console.log(`  ↳ ${name}.png`);
}

async function focusElement(page: Page, selector: string, name: string, padding = 12) {
  const handle = await page.$(selector);
  if (!handle) throw new Error(`element not found: ${selector}`);
  const box = await handle.boundingBox();
  if (!box) throw new Error(`no bounding box for ${selector}`);
  const out = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({
    path: out,
    clip: {
      x: Math.max(0, box.x - padding),
      y: Math.max(0, box.y - padding),
      width: box.width + padding * 2,
      height: box.height + padding * 2,
    },
  });
  console.log(`  ↳ ${name}.png (focus)`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: VIEWPORT,
    args: ['--lang=zh-CN'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport(VIEWPORT);

    console.log('[1/9] 打开监控大屏（1×）');
    await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
    await wait(3500);
    await shoot(page, '01-dashboard-overview');

    console.log('[2/9] 楼层平面图特写');
    await focusElement(page, 'svg', '02-floor-plan');

    console.log('[3/9] 老人光点 hover 显示档案卡');
    // 在平面图区域中心附近 hover 触发 tooltip
    const svg = await page.$('svg');
    if (svg) {
      const box = await svg.boundingBox();
      if (box) {
        // hover 几次找到一个老人光点；光点区域分布在 box 中部
        await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.55);
        await wait(300);
        await page.mouse.move(box.x + box.width * 0.30, box.y + box.height * 0.45);
        await wait(500);
      }
    }
    await shoot(page, '03-resident-tooltip');

    console.log('[4/9] 切到 30× 等待告警');
    await setSpeedViaWs(30);
    await wait(15000);
    await shoot(page, '04-dashboard-with-alerts');

    console.log('[5/9] 告警 Feed 区特写');
    await focusElement(page, '.neon-panel:has(button)', '05-alert-feed').catch(async () => {
      // 兜底：直接截整页
      await shoot(page, '05-alert-feed');
    });

    console.log('[6/9] 轨迹回放页');
    await page.goto(`${FRONTEND_URL}/playback`, { waitUntil: 'networkidle2' });
    await wait(2500);
    await shoot(page, '06-playback');

    console.log('[7/9] 时间轴特写（含红色告警标记）');
    // 选择第一个 lost 老人 p004（张志远）以保证有 marker
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')) as HTMLButtonElement[];
      const target = buttons.find((b) => b.textContent?.includes('张志远'));
      target?.click();
    });
    await wait(1500);
    await shoot(page, '07-playback-timeline');

    console.log('[8/9] 热力图 6 小时');
    await page.goto(`${FRONTEND_URL}/heatmap`, { waitUntil: 'networkidle2' });
    await wait(2500);
    // 切到 6 小时窗口
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')) as HTMLButtonElement[];
      const target = buttons.find((b) => b.textContent?.trim() === '6 小时');
      target?.click();
    });
    await wait(4000);
    await shoot(page, '08-heatmap-6h');

    console.log('[9/9] 热力图 24 小时');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')) as HTMLButtonElement[];
      const target = buttons.find((b) => b.textContent?.trim() === '24 小时');
      target?.click();
    });
    await wait(4000);
    await shoot(page, '09-heatmap-24h');

    // 把模拟器调回 1×，避免影响后续手动演示
    await setSpeedViaWs(1);

    console.log('\n[capture-screens] 完成。');
    const list = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.png'));
    console.log(`共 ${list.length} 张：`);
    for (const f of list) console.log('  ' + f);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
