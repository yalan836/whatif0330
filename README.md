# What-if: AI-Driven Interactive Narrative Game
> **Note**: Scroll down for the Chinese version. (中文版请向下滚动)

A Next.js-based full-stack text adventure application.
After the player inputs an action, the system generates the narrative, scene images, and video storyboards in real-time, automatically stitching them into a review video upon reaching an ending.

## Online Access
- **Public URL**: `https://whatif-video.vercel.app`
- **Hosting Platform**: Vercel
- **Status**: The system is deployed online and can be accessed through the public Web application entry.

## ✨ Core Capabilities
- **Dynamic Narrative**: Uses Gemini / DeepSeek to generate plots, options, and state changes.
- **Image Generation**: Uses Gemini / Doubao to generate scene images, with graceful degradation to the previous frame upon failure.
- **Video Capabilities**: Generates an image for the current round first, uses it as the initial frame for Doubao video generation, and finally stitches them together via `/api/video/join`.
- **Full-Stack Logging**: Structured logs across frontend and backend, Trace/Request ID tracking, and sensitive field redaction.
- **Monorepo Deployment**: Built with Next.js App Router + Route Handlers, unifying frontend and backend in a single codebase.

## 🎮 Chapter & Round Rules
- The opening generates a guide storyboard, recorded as `ch0`.
- Formal gameplay phase: Each player choice counts as 1 round.
- Advances 1 chapter every 4 rounds (rounds then reset).
- Exceeding the total chapters selected at the start triggers the ending and review process.

## 🏗 Architecture Quick Glance
- **Frontend Entry**: `app/page.tsx` -> `src/NextAppClient.tsx` -> `src/App.tsx`
- **Core Orchestrator**: `src/hooks/useGameActions.ts`
- **AI Service Wrapper**: `src/services/aiService.ts`
- **Backend APIs**: `app/api/**/route.ts`
- **Logging Core**: `src/components/LoggingBootstrap.tsx` + `src/server/logger.ts`

## 🚀 Quick Start

### Online Demo
- Visit: `https://whatif-video.vercel.app`
- Deployment Platform: Vercel

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development Mode

```bash
npm run dev
```

Visit: `http://localhost:3000`

### Production Build & Start

```bash
npm run build
npm run start
```

## 🔐 Model & API Key Configuration
Upon first entry, you will see the model configuration page. Fill in as needed:
- **Language Model**: Gemini or DeepSeek
- **Image Model**: Gemini or Doubao
- **Video Model**: Doubao

The current flow is: "Frontend Configuration -> Backend Route Handlers call external models".

## 🔌 Backend API List

### AI Routes
- `POST /api/ai/text`: Text narrative generation
- `POST /api/ai/image`: Image generation
- `POST /api/ai/test`: Model connectivity test

### Doubao Proxy
- `POST/GET /api/doubao/proxy`
- `POST /api/doubao/images/generations`

### Media & Upload
- `POST /api/upload_image`
- `POST /api/video/join`

### Logging
- `POST /api/log`
- `POST /api/logs/interaction`
- `POST /api/logs/test`
- `GET /api/logs/download/{type}`

## 📝 Logging & Troubleshooting
- **Frontend Auto-Capture**: JS exceptions, unhandled Promises, resource errors, breadcrumb clicks, request latencies.
- **Backend Auto-Record**: Access logs, error logs, external API latency, and failure contexts.
- **Key Tracking Fields**: `traceId`, `requestId`, `sessionId`, `userId`, `timestamp`, `level`.

## 🖼 Documentation Screenshots (Place in docs/images)
- `docs/images/setup-api-config.png`
- `docs/images/game-main-ui.png`
- `docs/images/review-journey.png`
- `docs/images/log-structure-sample.png`

![Model Configuration Page](docs/images/setup-api-config.png)
![Main Game Interface](docs/images/game-main-ui.png)
![Review Journey](docs/images/review-journey.png)
![Log Structure Sample](docs/images/log-structure-sample.png)

## 📂 Directory Structure (Current)

```text
What-if_Video0317/
├── app/
│   ├── api/
│   │   ├── ai/{text,image,test}/route.ts
│   │   ├── doubao/{proxy,images/generations}/route.ts
│   │   ├── upload_image/route.ts
│   │   ├── video/join/route.ts
│   │   ├── log/route.ts
│   │   └── logs/{interaction,test,download/[type]}/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── src/
│   ├── components/
│   ├── hooks/
│   ├── prompts/
│   ├── services/
│   ├── server/
│   ├── shared/
│   ├── store/
│   └── utils/
├── middleware.ts
├── next.config.ts
├── postcss.config.mjs
├── ARCHITECTURE.md
├── PRD.md
└── README.md
```

## ❓ FAQ
- **White screen or HMR anomalies**: Refresh the page first, then restart `npm run dev` (the script automatically cleans `.next`).
- **Image/Video generation failed**: Check the corresponding model Key and quota; the system will gracefully degrade in some scenarios.
- **Want to see the full architecture?**: Check [ARCHITECTURE.md](ARCHITECTURE.md).

## 📄 License
MIT

---
<br/>

# What-if：AI 驱动互动叙事游戏

基于 Next.js 的前后端一体化文字冒险应用。  
玩家输入动作后，系统会实时生成剧情、场景图像与视频分镜，并在结局后自动拼接回顾视频。

## 在线访问
- **访问地址**：`https://whatif-video.vercel.app`
- **部署平台**：Vercel
- **当前状态**：系统已完成线上部署，可通过公网 Web 入口访问。

## ✨ 核心能力
- 动态叙事：Gemini / DeepSeek 生成剧情、选项和状态变化。
- 图像生成：Gemini / Doubao 生成场景图，失败时可降级沿用上一帧。
- 视频能力：每轮先生成当轮图片，再以该图作为首帧调用 Doubao 视频生成，最终经 `/api/video/join` 拼接。
- 全栈日志：前后端结构化日志、Trace/Request 追踪、敏感字段脱敏。
- 单仓部署：Next App Router + Route Handlers，一套代码覆盖前后端。

## 🎮 章节与轮数规则
- 开局会生成导引分镜，记为 `ch0`。
- 正式游戏阶段：每次玩家选择算 1 轮。
- 每 4 轮推进 1 个章节（轮数重置）。
- 超过开局选择的总章节数后，自动进入结局与回顾流程。

## 🏗 架构速览
- 前端入口：`app/page.tsx` -> `src/NextAppClient.tsx` -> `src/App.tsx`
- 核心编排：`src/hooks/useGameActions.ts`
- AI 服务封装：`src/services/aiService.ts`
- 后端 API：`app/api/**/route.ts`
- 日志核心：`src/components/LoggingBootstrap.tsx` + `src/server/logger.ts`

## 🚀 快速开始

### 在线体验
- 访问地址：`https://whatif-video.vercel.app`
- 部署平台：Vercel

### 环境要求
- Node.js 18+
- npm

### 安装

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问：`http://localhost:3000`

### 生产构建与启动

```bash
npm run build
npm run start
```

## 🔐 模型与 API Key 配置
首次进入会看到模型配置页，按需填写：
- 语言模型：Gemini 或 DeepSeek
- 图片模型：Gemini 或 Doubao
- 视频模型：Doubao

当前流程为“前端配置 -> 后端 Route Handler 调用外部模型”。

## 🔌 后端 API 清单

### AI 路由
- `POST /api/ai/text`：文本剧情生成
- `POST /api/ai/image`：图片生成
- `POST /api/ai/test`：模型连通性测试

### Doubao 代理
- `POST/GET /api/doubao/proxy`
- `POST /api/doubao/images/generations`

### 媒体与上传
- `POST /api/upload_image`
- `POST /api/video/join`

### 日志
- `POST /api/log`
- `POST /api/logs/interaction`
- `POST /api/logs/test`
- `GET /api/logs/download/{type}`

## 📝 日志与排障
- 前端自动采集：JS 异常、Promise 未捕获、资源错误、点击面包屑、请求耗时。
- 后端自动记录：访问日志、错误日志、外部 API 耗时与失败上下文。
- 关键追踪字段：`traceId`、`requestId`、`sessionId`、`userId`、`timestamp`、`level`。

## 🖼 文档截图位（请放到 docs/images）
- `docs/images/setup-api-config.png`
- `docs/images/game-main-ui.png`
- `docs/images/review-journey.png`
- `docs/images/log-structure-sample.png`

![模型配置页](docs/images/setup-api-config.png)
![主游戏界面](docs/images/game-main-ui.png)
![回顾旅程](docs/images/review-journey.png)
![日志结构样例](docs/images/log-structure-sample.png)

## 📂 目录结构（当前）

```text
What-if_Video0317/
├── app/
│   ├── api/
│   │   ├── ai/{text,image,test}/route.ts
│   │   ├── doubao/{proxy,images/generations}/route.ts
│   │   ├── upload_image/route.ts
│   │   ├── video/join/route.ts
│   │   ├── log/route.ts
│   │   └── logs/{interaction,test,download/[type]}/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── src/
│   ├── components/
│   ├── hooks/
│   ├── prompts/
│   ├── services/
│   ├── server/
│   ├── shared/
│   ├── store/
│   └── utils/
├── middleware.ts
├── next.config.ts
├── postcss.config.mjs
├── ARCHITECTURE.md
├── PRD.md
└── README.md
```

## ❓ 常见问题
- 白屏或热更新异常：先刷新页面，再重启 `npm run dev`（已在脚本中自动清理 `.next`）。
- 图片/视频生成失败：检查对应模型 Key 与额度，系统会在部分场景自动降级。
- 想看完整架构：查看 [ARCHITECTURE.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/ARCHITECTURE.md)。

## 📄 License
MIT
