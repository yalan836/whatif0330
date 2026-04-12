# 文档同步计划：Next.js 架构改造后的 ARCHITECTURE/PRD/README 对齐

## Summary
- 目标：将 [ARCHITECTURE.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/ARCHITECTURE.md)、[PRD.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PRD.md)、[README.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/README.md) 与当前代码实现完全对齐，并补充真实截图引用。
- 范围：按“完整同步”执行，覆盖 Next.js 全栈架构、API 路由、日志系统、API Key 新流程、运行命令、目录结构与流程图。
- 图片策略：采用“混合”方案（Mermaid + 真实截图）；真实截图由你提供，我给出明确拍摄清单与命名，统一放 `docs/images`。

## Current State Analysis

### 1) 文档与现状的关键不一致
- 技术栈仍写为 React18 + Vite，实际已是 Next.js App Router（`app/layout.tsx`、`app/page.tsx`、`next.config.ts`）。
- README 与 ARCHITECTURE 的启动与构建描述仍偏 Vite，实际脚本是 `next dev/build/start`（`package.json`）。
- 架构层次已从“前端单体 + 独立 server.ts”转为“Next 前后端一体”，但文档尚未完整体现 Route Handlers 与后端职责边界。
- API 能力已集中在 `app/api/**/route.ts`（AI 文本/图片/测试、Doubao 代理、日志、视频拼接等），文档尚未系统化列出。
- 新日志体系（traceId/requestId、前后端结构化日志、脱敏规则）已落地在 `src/shared/logging.ts`、`src/server/logger.ts`、`src/components/LoggingBootstrap.tsx`，文档未完整覆盖。
- API Key 流程已变更为“配置页可填写 Gemini/DeepSeek/Doubao，并经后端调用”，文档仍有旧表述。

### 2) 代码事实基线（用于文档落地）
- 框架入口：`app/layout.tsx` + `app/page.tsx` + `src/NextAppClient.tsx`。
- 后端路由：`app/api/ai/*`、`app/api/doubao/*`、`app/api/video/join`、`app/api/logs/*`、`app/api/log`、`app/api/upload_image`。
- 运维与兼容：`middleware.ts`（旧 Vite 路径兼容）；`postcss.config.mjs`（Tailwind v4 + Next）。
- 日志：`src/shared/logging.ts`、`src/server/logger.ts`、`src/utils/logger.ts`、`src/components/LoggingBootstrap.tsx`。

## Proposed Changes

### A. 更新 ARCHITECTURE.md
- **改什么**
  - 重写“技术栈与分层图”到 Next.js 全栈模式（Presentation / App Logic / AI Service / Backend Route / Infrastructure）。
  - 新增“前后端请求链路图”：UI -> aiService -> `/api/*` -> 外部模型 -> 回写 Store。
  - 补充“日志与可观测性架构图”：前端采集、请求追踪头、后端结构化落盘、下载接口。
  - 更新目录结构（包含 `app/`、`app/api/`、`src/server/`、`src/shared/`、`middleware.ts`、`postcss.config.mjs`）。
- **为什么**
  - 该文档定位架构真相源，需要反映当前部署与运行边界。
- **怎么做**
  - 使用 Mermaid 保留高层图；在“关键页面示意”插入真实截图（从 `docs/images` 引用）。

### B. 更新 PRD.md
- **改什么**
  - 保留产品目标与核心玩法，更新“实现约束/技术实现说明”章节为 Next 全栈实现。
  - 新增“模型配置与密钥流程”说明（LLM/图片/视频配置输入、后端调用与错误提示链路）。
  - 增加“可观测性与安全合规”条目（通用日志字段、追踪 ID、敏感字段脱敏红线）。
  - 更新验收标准：新增“端到端追踪可用性、API 路由稳定性、日志结构化完整性”。
- **为什么**
  - PRD 需体现当前流程与验收口径，避免研发与文档目标偏离。
- **怎么做**
  - 保持产品语言风格，加入实现事实的“可验证条目”。

### C. 更新 README.md
- **改什么**
  - 快速开始改为 Next.js（`npm run dev/build/start`）；
  - 新增“架构速览（前后端一体）”与“API 路由清单”；
  - 更新 API Key 配置说明（Gemini/DeepSeek/Doubao 与对应字段）；
  - 更新项目结构树（以当前目录为准）；
  - 新增“常见问题（白屏、缓存、日志路径）”与排障步骤。
- **为什么**
  - README 是首入口，必须与当前可运行行为一致。
- **怎么做**
  - 用简短可执行命令 + 路由表 + 截图导览，提高新同学上手效率。

### D. 图片与资源更新（混合方案）
- **改什么**
  - 文档中新增真实截图引用，统一存放 `docs/images`。
  - Mermaid 图保留用于架构与流程抽象，截图用于“界面与配置流程”。
- **为什么**
  - 抽象图 + 真实界面结合，既准确又可读。
- **怎么做**
  - 你提供截图，我按固定命名在三份文档中落位引用。
  - 计划命名：
    - `docs/images/setup-api-config.png`（模型配置页）
    - `docs/images/game-main-ui.png`（主游戏界面：剧情/状态/地图）
    - `docs/images/review-journey.png`（回顾旅程/视频拼接页）
    - `docs/images/log-structure-sample.png`（日志样例或日志查看界面）

## Screenshot Checklist（请你截图后放到 docs/images）
- 模型配置页：需包含“语言模型/图片模型/视频模型 + API 输入框 + 测试按钮”。
- 主游戏页：需包含“剧情文本、选项、状态栏（HP/背包/地图）”。
- 回顾旅程页：需包含“分镜列表与最终视频区域”。
- 日志示例页（或终端/文件查看）：需能看见 `traceId/requestId/timestamp/level` 等字段。

## Assumptions & Decisions
- 决策：采用“混合图片方案 + 完整同步范围”。
- 决策：截图由你提供，我负责文档引用、说明与排版。
- 决策：截图目录固定为 `docs/images`。
- 假设：允许对三份文档进行较大幅度重写（以事实准确优先）。
- 假设：当前代码事实以仓库最新文件为准，不回溯历史架构。

## Verification Steps
- 文档一致性检查
  - 核对技术栈、命令、目录、API 路由是否与 `package.json`、`app/api/**`、`src/**` 一致。
  - 核对 API Key 流程与当前配置页行为一致。
- 链接与图片检查
  - 检查三份文档中的图片路径是否都能在 `docs/images` 命中。
  - 检查 Mermaid 语法在 Markdown 渲染器中可正常显示。
- 可读性检查
  - README 保持“3 分钟上手”；ARCHITECTURE 保持“分层 + 数据流”；PRD 保持“需求 + 验收”。

