/**
 * 源代码采集 / 排版的共用配置。
 * 修改这里即可同时影响 scan-source 与 build-source-pdf。
 */
import path from 'node:path';
import fs from 'node:fs';

export const ROOT = path.resolve(import.meta.dir, '..');

export interface SoftCopyrightConfig {
  softwareName?: string;
  softwareVersion?: string;
  copyrightOwner?: string;
  parties?: string[];
}

const LOCAL_CONFIG_PATH = path.join(ROOT, 'docs', 'soft-copyright.local.json');

const DEFAULT_SOFT_COPYRIGHT_CONFIG: Required<SoftCopyrightConfig> = {
  softwareName: '智慧养老安全监护系统',
  softwareVersion: 'V1.0',
  copyrightOwner: '著作权人待填写',
  parties: ['合作方一', '合作方二', '合作方三', '合作方四'],
};

function loadSoftCopyrightConfig(): Required<SoftCopyrightConfig> {
  if (!fs.existsSync(LOCAL_CONFIG_PATH)) return DEFAULT_SOFT_COPYRIGHT_CONFIG;

  const parsed = JSON.parse(fs.readFileSync(LOCAL_CONFIG_PATH, 'utf8')) as SoftCopyrightConfig;
  const parties = parsed.parties?.filter(Boolean) ?? DEFAULT_SOFT_COPYRIGHT_CONFIG.parties;

  return {
    softwareName: parsed.softwareName || DEFAULT_SOFT_COPYRIGHT_CONFIG.softwareName,
    softwareVersion: parsed.softwareVersion || DEFAULT_SOFT_COPYRIGHT_CONFIG.softwareVersion,
    copyrightOwner: parsed.copyrightOwner || parties.join('、') || DEFAULT_SOFT_COPYRIGHT_CONFIG.copyrightOwner,
    parties: [...parties, ...DEFAULT_SOFT_COPYRIGHT_CONFIG.parties].slice(0, 4),
  };
}

export const SOFT_COPYRIGHT_CONFIG = loadSoftCopyrightConfig();

/** 软件名 + 版本号（页眉用） */
export const SOFTWARE_NAME = SOFT_COPYRIGHT_CONFIG.softwareName;
export const SOFTWARE_VERSION = SOFT_COPYRIGHT_CONFIG.softwareVersion;
/** 著作权人全称由 docs/soft-copyright.local.json 提供，该文件不提交到公开仓库 */
export const COPYRIGHT_OWNER = SOFT_COPYRIGHT_CONFIG.copyrightOwner;
export const PARTIES = SOFT_COPYRIGHT_CONFIG.parties;

/** 收录哪些目录（按出现顺序排版） */
export const INCLUDE_DIRS = [
  'packages/shared/src',
  'apps/server/src',
  'apps/web/src',
];

/** 文件扩展名白名单 */
export const EXT_WHITELIST = new Set(['.ts', '.tsx', '.css']);

/** 跳过这些路径片段 */
export const SKIP_PATTERNS = [
  /[\\/]node_modules[\\/]/,
  /[\\/]dist[\\/]/,
  /\.d\.ts$/,
  /[\\/]\.vite[\\/]/,
  /[\\/]\.cache[\\/]/,
];

/** 每页保留行数（满足 ≥50 行要求） */
export const LINES_PER_PAGE = 50;
/** 总目标页数（前 30 + 后 30） */
export const TOTAL_PAGES = 60;
/** 是否启用「>3000 行就只保留前后各 30 页」的截取规则 */
export const TRUNCATE_LARGE_PROJECTS = true;
/** 项目超过此行数时启用截断 */
export const TRUNCATE_THRESHOLD = 3000;

/** 字号 / 行高（CSS） */
export const FONT_PX = 11;
export const LINE_HEIGHT_PX = 14;
