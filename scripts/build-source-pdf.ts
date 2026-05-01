/**
 * 生成软著合规的源代码鉴别材料 PDF。
 *
 * 输出：docs/source-code.pdf
 *
 * 排版规则（与 2026 中国版权保护中心要求对齐）：
 *   - 每页 ≥50 行有效代码（已去除所有纯空行）
 *   - 字号 11px / 等宽字体 / 行高紧凑
 *   - 页眉：软件全称 + 版本号，右上角页码
 *   - 第 1 页第一行 = 模块开头（import / export / 文件起始）
 *   - 最后一页最后一行 = 模块结尾（闭合大括号 / 文件末尾）
 *   - 总页数 ≤60；超过时取「前 30 页 + 后 30 页」并加分隔页
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';
import { collectAll, dropAllBlanks, paginate } from './source-collect';
import {
  COPYRIGHT_OWNER,
  FONT_PX,
  LINES_PER_PAGE,
  LINE_HEIGHT_PX,
  ROOT,
  SOFTWARE_NAME,
  SOFTWARE_VERSION,
  TOTAL_PAGES,
} from './source-config';

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderLine(text: string) {
  if (text.length === 0) return '<span class="blank">&nbsp;</span>';
  return escapeHtml(text).replace(/ {2,}/g, (m) => '&nbsp;'.repeat(m.length));
}

function renderHtml(pages: string[][]): string {
  const totalPages = pages.length;
  let runningLineNo = 0;
  const pagesHtml = pages
    .map((lines, i) => {
      const pageNo = i + 1;
      const codeRows = lines
        .map((l) => {
          runningLineNo += 1;
          return `<div class="row"><span class="ln">${String(runningLineNo).padStart(4, ' ').replace(/ /g, '&nbsp;')}</span><span class="ct">${renderLine(l)}</span></div>`;
        })
        .join('');
      return `
<section class="page">
  <header class="hdr">
    <span class="hdr-title">${escapeHtml(SOFTWARE_NAME)} ${escapeHtml(SOFTWARE_VERSION)}</span>
    <span class="hdr-page">第 ${pageNo} / 共 ${totalPages} 页</span>
  </header>
  <main class="code">${codeRows}</main>
  <footer class="ftr">
    <span>著作权人：${escapeHtml(COPYRIGHT_OWNER)}</span>
    <span>${pageNo === 1 ? '首页 · 模块开头' : pageNo === totalPages ? '程序结束' : ''}</span>
  </footer>
</section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(SOFTWARE_NAME)} ${escapeHtml(SOFTWARE_VERSION)} 源代码</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; font-family: 'Consolas', 'Cascadia Mono', 'Courier New', monospace; }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 14mm 14mm 12mm 14mm;
    display: flex;
    flex-direction: column;
    page-break-after: always;
    break-after: page;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }
  .hdr {
    border-bottom: 1px solid #000;
    padding-bottom: 4px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-family: 'SimSun', 'Microsoft YaHei', serif;
    font-size: 11px;
  }
  .hdr-title { font-weight: 600; letter-spacing: 0.5px; }
  .hdr-page { color: #000; font-size: 11px; font-variant-numeric: tabular-nums; }
  .code {
    flex: 1;
    margin-top: 6px;
    font-size: ${FONT_PX}px;
    line-height: ${LINE_HEIGHT_PX}px;
    white-space: pre;
    overflow: hidden;
  }
  .row { padding: 0; height: ${LINE_HEIGHT_PX}px; display: flex; align-items: stretch; }
  .ln {
    display: inline-block;
    width: 36px;
    flex: 0 0 36px;
    color: #999;
    text-align: right;
    padding-right: 8px;
    margin-right: 8px;
    border-right: 1px solid #ddd;
    user-select: none;
    font-variant-numeric: tabular-nums;
  }
  .ct { flex: 1; white-space: pre; overflow: hidden; }
  .blank { color: transparent; }
  .ftr {
    border-top: 1px solid #ccc;
    padding-top: 4px;
    display: flex;
    justify-content: space-between;
    font-family: 'SimSun', 'Microsoft YaHei', serif;
    font-size: 10px;
    color: #555;
  }
</style>
</head>
<body>${pagesHtml}</body>
</html>`;
}

async function main() {
  const { lines, files } = collectAll();
  const dense = dropAllBlanks(lines);
  console.log(`[build-source-pdf] 文件 ${files.length} 个，有效代码 ${dense.length} 行`);

  let chosen = dense;
  let strategy: 'full' | 'truncated' = 'full';
  if (paginate(dense, LINES_PER_PAGE).length > TOTAL_PAGES) {
    // 截断：前 30 页 + 后 30 页
    const head = dense.slice(0, 30 * LINES_PER_PAGE);
    const tail = dense.slice(-30 * LINES_PER_PAGE);
    chosen = [...head, ...tail];
    strategy = 'truncated';
  }
  const pages = paginate(
    chosen.map((l) => l.content),
    LINES_PER_PAGE,
  );
  console.log(`[build-source-pdf] 排版策略：${strategy}，总页数 ${pages.length}`);
  console.log(`[build-source-pdf] 首行: ${chosen[0]?.file}:${chosen[0]?.lineNo}`);
  console.log(`[build-source-pdf] 末行: ${chosen[chosen.length - 1]?.file}:${chosen[chosen.length - 1]?.lineNo}`);

  const html = renderHtml(pages);
  const outDir = path.join(ROOT, 'docs');
  fs.mkdirSync(outDir, { recursive: true });
  const htmlPath = path.join(outDir, 'source-code.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.emulateMediaType('print');
    const pdfPath = path.join(outDir, 'source-code.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    console.log(`[build-source-pdf] 写入 ${pdfPath}`);
    const stat = fs.statSync(pdfPath);
    console.log(`[build-source-pdf] 大小 ${(stat.size / 1024).toFixed(1)} KB`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
