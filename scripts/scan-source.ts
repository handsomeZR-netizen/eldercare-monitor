/**
 * 扫描脚本：在生成 PDF 前先看一眼源代码总量、是否需要截断、首末页样子。
 *   bun run scripts/scan-source.ts
 */
import { collectAll, compactBlanks } from './source-collect';
import {
  LINES_PER_PAGE,
  TOTAL_PAGES,
  TRUNCATE_LARGE_PROJECTS,
  TRUNCATE_THRESHOLD,
} from './source-config';

const { lines, files } = collectAll();
const compact = compactBlanks(lines);
const effective = compact.filter((l) => !l.blank).length;
const totalIncBlank = compact.length;

console.log('=== 源代码扫描结果 ===');
console.log('文件数：', files.length);
console.log('压缩空行后总行数：', totalIncBlank);
console.log('其中有效（非空）行数：', effective);
console.log('每页目标行数：', LINES_PER_PAGE);
console.log('目标总页数：', TOTAL_PAGES, `(共 ${TOTAL_PAGES * LINES_PER_PAGE} 行)`);

if (effective >= TRUNCATE_THRESHOLD && TRUNCATE_LARGE_PROJECTS) {
  console.log('→ 触发截断策略：取前 30 页 + 后 30 页（中间用分隔页过渡）');
} else if (totalIncBlank < TOTAL_PAGES * LINES_PER_PAGE) {
  console.log('→ 行数不够 60 页，将全量提交（中国版权保护中心允许不足 60 页全交）');
}

console.log('\n=== 文件列表（按收录顺序） ===');
files.forEach((f, i) => console.log(`${String(i + 1).padStart(3)}. ${f}`));

console.log('\n=== 第 1 页第 1 行 ===');
const firstNonBlank = compact.find((l) => !l.blank);
if (firstNonBlank) {
  console.log(`${firstNonBlank.file}:${firstNonBlank.lineNo}`);
  console.log(`  ${firstNonBlank.content}`);
}

console.log('\n=== 最后一行 ===');
for (let i = compact.length - 1; i >= 0; i--) {
  if (!compact[i]!.blank) {
    const l = compact[i]!;
    console.log(`${l.file}:${l.lineNo}`);
    console.log(`  ${l.content}`);
    break;
  }
}
