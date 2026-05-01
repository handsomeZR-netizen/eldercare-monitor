/**
 * 收集 + 清洗源代码：
 *   1. 走 INCLUDE_DIRS，按字典序拿所有源文件
 *   2. 删除单行注释中可能包含个人信息（人名/邮箱/电话/地址/版权/日期）的部分
 *   3. 跳过纯空行（不计入 ≥50 行/页 的有效行数）
 *   4. 保留每行原始缩进与代码内容
 */
import fs from 'node:fs';
import path from 'node:path';
import { EXT_WHITELIST, INCLUDE_DIRS, ROOT, SKIP_PATTERNS } from './source-config';

export interface CollectedLine {
  /** 文件相对路径（用于段落分隔标注，软著 PDF 中可选择不展示） */
  file: string;
  /** 源文件中的原始行号 */
  lineNo: number;
  /** 经清洗后的行内容 */
  content: string;
  /** 是否为纯空白行（用于 ≥50 行/页 计数排除） */
  blank: boolean;
}

/** 隐去含个人信息的注释。整行只是注释则置空，否则只删尾部注释。 */
function sanitizeComment(line: string): string {
  // 整行行注释
  const m = line.match(/^(\s*)\/\/(.*)$/);
  if (m) {
    if (looksRisky(m[2]!)) return '';
    return line;
  }
  // 行尾注释
  const idx = line.indexOf('//');
  if (idx >= 0) {
    const tail = line.slice(idx + 2);
    if (looksRisky(tail)) return line.slice(0, idx).trimEnd();
  }
  return line;
}

const RISKY_PATTERNS = [
  /@[a-zA-Z0-9_.-]+\.[a-zA-Z]{2,}/, // 邮箱
  /\b\d{11}\b/, // 11 位手机号
  /\b\d{17}[\dXx]\b/, // 身份证
  /版权|copyright|©|All\s+Rights\s+Reserved/i,
  /author|作者|姓名|联系人|地址|address|tel|phone|电话/i,
  /\b(19|20)\d{2}[-/年]\s?\d{1,2}[-/月]\s?\d{1,2}/, // 日期
];

function looksRisky(text: string): boolean {
  return RISKY_PATTERNS.some((re) => re.test(text));
}

function walk(dir: string): string[] {
  const out: string[] = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop()!;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = path.join(cur, e.name);
      if (SKIP_PATTERNS.some((re) => re.test(full))) continue;
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile()) {
        const ext = path.extname(e.name).toLowerCase();
        if (EXT_WHITELIST.has(ext)) out.push(full);
      }
    }
  }
  out.sort();
  return out;
}

export function collectAll(): { lines: CollectedLine[]; files: string[] } {
  const files: string[] = [];
  for (const d of INCLUDE_DIRS) {
    const abs = path.join(ROOT, d);
    if (!fs.existsSync(abs)) continue;
    files.push(...walk(abs));
  }

  const lines: CollectedLine[] = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const text = fs.readFileSync(f, 'utf8');
    const fileLines = text.split(/\r?\n/);
    fileLines.forEach((raw, i) => {
      const cleaned = sanitizeComment(raw);
      lines.push({
        file: rel,
        lineNo: i + 1,
        content: cleaned,
        blank: cleaned.trim().length === 0,
      });
    });
  }

  return { lines, files: files.map((f) => path.relative(ROOT, f).replace(/\\/g, '/')) };
}

/** 移除连续多于 1 行的纯空行，使每页 ≥50 行更易达成。 */
export function compactBlanks(lines: CollectedLine[]): CollectedLine[] {
  const out: CollectedLine[] = [];
  let lastBlank = false;
  for (const l of lines) {
    if (l.blank && lastBlank) continue;
    out.push(l);
    lastBlank = l.blank;
  }
  return out;
}

/** 去除所有纯空行（页内每页都满 50 行用此版本）。 */
export function dropAllBlanks(lines: CollectedLine[]): CollectedLine[] {
  return lines.filter((l) => !l.blank);
}

/** 把行序列切成等长 N 行/页 的 chunks（最后一页可能不足 N）。 */
export function paginate<T>(lines: T[], perPage: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < lines.length; i += perPage) {
    pages.push(lines.slice(i, i + perPage));
  }
  return pages;
}
