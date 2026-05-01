# 智慧养老安全监护系统

<p align="center">
  <img alt="智慧养老安全监护系统" src="https://capsule-render.vercel.app/api?type=waving&height=180&color=0:0EA5E9,50:22C55E,100:F97316&text=ElderCare%20Monitor&fontColor=ffffff&fontSize=42&fontAlignY=36&desc=Realtime%20Safety%20Monitoring%20Dashboard&descAlignY=58" />
</p>

<p align="center">
  <a href="https://bun.sh"><img alt="Bun" src="https://img.shields.io/badge/Bun-1.3+-14151A?style=for-the-badge&logo=bun&logoColor=white" /></a>
  <a href="https://react.dev"><img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" /></a>
  <a href="https://vite.dev"><img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /></a>
  <a href="https://hono.dev"><img alt="Hono" src="https://img.shields.io/badge/Hono-4-E36002?style=for-the-badge&logo=hono&logoColor=white" /></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" /></a>
  <img alt="WebSocket" src="https://img.shields.io/badge/WebSocket-%E5%AE%9E%E6%97%B6%E6%8E%A8%E9%80%81-22C55E?style=for-the-badge" />
  <img alt="Release" src="https://img.shields.io/badge/Release-v1.0.0-F97316?style=for-the-badge" />
</p>

智慧养老安全监护系统是一套面向养老院、护理院、康养中心等机构场景的实时安全监护平台。系统在楼层平面图上展示老人实时位置，结合规则引擎识别走廊徘徊、卫生间滞留、公共区域长时间停留等异常行为，并通过 WebSocket 将位置变化、告警事件和告警解除状态实时推送到前端。

项目采用 Bun Workspace 组织代码，后端使用 Hono + Bun WebSocket，前端使用 React 19 + Vite + TypeScript，前后端共享一套领域类型与告警阈值配置。

## 功能亮点

- **实时监控大屏**：在楼层平面图上展示老人位置、房间区域、走廊分段、活动状态和当前告警。
- **异常徘徊检测**：基于 10 分钟滑动窗口统计走廊分段穿越次数，识别同一区域反复往返行为。
- **滞留风险识别**：按区域类型配置阈值，例如卫生间 8 分钟、入口 3 分钟、卧室 60 分钟。
- **告警推送与解除**：通过 WebSocket 推送新增告警、告警解除、系统时钟和模拟倍速变化。
- **轨迹回放**：按老人和时间范围查询历史位置点，在时间轴上复盘移动路线与告警节点。
- **热力分析**：按 15 分钟、1 小时、6 小时、24 小时统计区域活跃密度，辅助护理管理复盘。
- **软著材料工具链**：支持本地生成源代码鉴别材料、使用说明书和合作开发协议，私有申请人信息不会进入公开仓库。

## 系统架构

```text
apps/
  server/        后端服务：Hono HTTP API、Bun WebSocket、模拟器、检测引擎
  web/           前端应用：React 大屏、轨迹回放、热力分析、实时状态管理
packages/
  shared/        前后端共享类型、告警常量、倍速配置
scripts/         软著材料与截图生成脚本
docs/
  diagrams/      公开架构图与说明书示意图
```

核心数据流：

```text
模拟器位置更新
  -> 历史轨迹环形缓冲
  -> 徘徊 / 滞留检测
  -> 告警记录
  -> WebSocket 广播
  -> 前端实时状态仓库
  -> 监控大屏 / 告警列表 / 轨迹回放 / 热力图
```

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 运行时 | Bun |
| 后端 | Hono、Bun.serve、WebSocket |
| 前端 | React 19、Vite 6、TypeScript、React Router、Zustand |
| 样式 | Tailwind CSS 4、自定义大屏样式 |
| 共享模型 | Workspace 包 `@eldercare/shared` |
| 文档生成 | Puppeteer、LaTeX/XeLaTeX、docx |

## 快速启动

安装依赖：

```bash
bun install
```

同时启动后端和前端：

```bash
bun run dev
```

默认访问地址：

| 服务 | 地址 |
| --- | --- |
| 前端页面 | `http://localhost:5173` |
| 后端 API | `http://localhost:3000` |
| WebSocket | `ws://localhost:3000/ws` |
| 健康检查 | `http://localhost:3000/api/health` |

模拟器默认从 09:00 开始，以 `1x` 倍速推进。可以在页面右上角切换倍速，也可以使用调试脚本快速触发演示数据：

```bash
bun run --cwd apps/server src/sim/speed-tool.ts 30
```

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `bun run dev` | 同时启动后端和前端 |
| `bun run dev:server` | 仅启动后端服务 |
| `bun run dev:web` | 仅启动前端开发服务器 |
| `bun run build` | 类型检查并构建前端 |
| `bun run preview` | 预览前端构建产物 |
| `bun run docs:scan` | 扫描源代码材料行数 |
| `bun run docs:source` | 生成源代码鉴别材料 |
| `bun run docs:capture` | 自动截图用于说明书 |
| `bun run docs:manual` | 编译 LaTeX 使用说明书 |
| `bun run docs:agreement` | 生成合作开发协议 Word 文档 |
| `bun run docs:all` | 执行完整材料生成流程 |

## HTTP 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 服务健康检查 |
| `GET` | `/api/floor` | 获取楼层平面图、区域和寻路节点 |
| `GET` | `/api/residents` | 获取老人档案列表 |
| `GET` | `/api/alerts/active` | 获取当前进行中的告警 |
| `GET` | `/api/alerts/recent?limit=200` | 获取最近告警记录 |
| `GET` | `/api/playback?residentId=...&from=...&to=...` | 查询指定老人的历史轨迹 |
| `GET` | `/api/heatmap?windowSec=3600&to=...` | 生成指定时间窗口的热力网格 |

## WebSocket 消息

服务端推送：

```ts
type WsMessage =
  | { type: 'hello'; clockMs: number; speed: number; floor: string }
  | { type: 'tick'; clockMs: number; positions: Position[] }
  | { type: 'alert'; event: AlertEvent }
  | { type: 'alert.resolved'; id: string; endTs: number }
  | { type: 'speed'; speed: number }
  | { type: 'pong'; t: number };
```

客户端发送：

```ts
type ClientMessage =
  | { type: 'setSpeed'; speed: number }
  | { type: 'ping'; t: number };
```

## 告警规则

告警阈值集中维护在 `packages/shared/src/constants.ts`。

| 规则 | 默认值 |
| --- | --- |
| 卫生间滞留 | 8 分钟 |
| 走廊滞留 | 5 分钟 |
| 卧室滞留 | 60 分钟 |
| 休闲厅滞留 | 90 分钟 |
| 餐厅滞留 | 60 分钟 |
| 入口滞留 | 3 分钟 |
| 徘徊检测窗口 | 10 分钟 |
| 徘徊触发阈值 | 同一走廊分段进入 4 次 |
| 告警冷却 | 同一老人、同一类型、同一区域 90 秒 |

严重程度按超出阈值比例划分：

- `low`：达到阈值
- `mid`：达到阈值的 `1.5x`
- `high`：达到阈值的 `2.5x`

## 软著材料生成

仓库包含软著材料生成脚本。真实申请人姓名、签署信息和客户资料应只保存在本地私有配置中，不应提交到公开仓库。

复制示例配置：

```bash
cp docs/soft-copyright.example.json docs/soft-copyright.local.json
```

填写 `docs/soft-copyright.local.json` 后生成材料：

```bash
bun run docs:source
bun run docs:manual
bun run docs:agreement
```

以下内容已被 `.gitignore` 排除：本地申请人配置、PDF/DOCX 生成产物、截图、LaTeX build 目录、临时 Word 锁文件。

## 生产构建

构建前端：

```bash
bun run build
```

启动后端：

```bash
bun run --cwd apps/server start
```

前端构建产物位于 `apps/web/dist`，可由静态服务器托管，也可与后端服务部署在同一反向代理之后。后端默认端口为 `3000`，可通过 `PORT` 环境变量调整。

## 项目说明

- 当前版本使用内存模拟器生成位置数据，适合演示、测试和材料截图。
- 历史轨迹使用环形缓冲保存，用于轨迹回放和热力分析。
- 检测引擎采用透明规则实现，阈值可以按养老机构实际管理要求调整。
- 如接入真实定位设备，可替换模拟器数据源，同时保留 `Position` 和 `AlertEvent` 数据契约。
