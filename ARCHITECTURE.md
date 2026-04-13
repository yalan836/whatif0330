# System Architecture Document (ARCHITECTURE)
> **Note**: Scroll down for the Chinese version. (中文版请向下滚动)

## 1. Tech Stack
- **Full-Stack Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **State Management**: Zustand (`gameStore` / `uiStore` / `settingsStore`)
- **Animation**: Motion (`motion`)
- **AI Integration**: `@google/genai` + Fetch (DeepSeek/Doubao)
- **Video Stitching**: `fluent-ffmpeg` + `@ffmpeg-installer/ffmpeg` + `@ffprobe-installer/ffprobe`
- **Logging System**: Full-stack structured logging + Trace/Request ID tracking + Sensitive data redaction

## 2. Overall Architecture Diagram

```mermaid
graph TB
    subgraph Client["Client (Browser / Mobile)"]
        User(("User"))
        subgraph UI["Presentation Layer (React UI)"]
            Page["Page Container (app/page.tsx)"]
            GameUI["Main Game UI (MainGameUI)"]
            SetupUI["Setup Panels (ApiSetup/GameSetup)"]
            LogBoot["Error Monitor (LoggingBootstrap)"]
        end
        
        subgraph Logic["Application Logic (Hooks & Store)"]
            Controller["Workflow Engine (useGameActions)"]
            Zustand["State Management (Zustand)"]
        end

        subgraph Service["Frontend Services"]
            AIService["AI Proxy (aiService)"]
            FrontLogger["Frontend Logger (utils/logger)"]
        end

        User --> Page
        Page --> SetupUI
        SetupUI --> GameUI
        GameUI --> Controller
        LogBoot --> FrontLogger
        Controller <--> Zustand
        Controller --> AIService
    end

    subgraph Server["Server (Next.js Node.js Env)"]
        subgraph API_Gateway["API Route Gateway (Route Handlers)"]
            TextRoute["Text Gen Route (/api/ai/text)"]
            ImageRoute["Image Gen Route (/api/ai/image)"]
            VideoRoute["Video Stitching Route (/api/video/join)"]
            LogRoute["Log Aggregation Route (/api/logs/*)"]
        end

        subgraph Server_Logic["Backend Services (Server Logic)"]
            Logger["Structured Logger (server/logger)"]
            Context["Request Tracing (shared/logging)"]
            FFmpeg["Multimedia Engine (FFmpeg)"]
        end
        
        AIService -->|HTTP Request| TextRoute
        AIService -->|HTTP Request| ImageRoute
        AIService -->|HTTP Request| VideoRoute
        FrontLogger -->|sendBeacon/Fetch| LogRoute
        
        TextRoute --> Logger
        ImageRoute --> Logger
        VideoRoute --> FFmpeg
        LogRoute --> Logger
    end

    subgraph External["External Infrastructure (3rd Party Services)"]
        Gemini["Google Gemini (Text/Image)"]
        DeepSeek["DeepSeek API (Logic/Reasoning)"]
        Doubao["ByteDance Doubao API (Vision/Language)"]
        LogFS[("Local Log Storage (JSONL)")]
    end

    TextRoute -->|API Call| DeepSeek
    TextRoute -->|API Call| Doubao
    ImageRoute -->|API Call| Gemini
    Logger -->|File I/O| LogFS
```

## 2.1 Online Deployment Topology
- **Deployment Shape**: The frontend pages and Next.js Route Handlers are hosted as a single full-stack Web application.
- **Hosting Platform**: Vercel
- **Public Entry**: `https://whatif-video.vercel.app`
- **Architecture Note**: The online deployment keeps the same monorepo and same-origin architecture described in this document, so the public instance follows the same request flow and API boundaries as the local and production builds.

## 3. Layers & Responsibilities

### 3.1 Presentation Layer (UI)
- **Entry**: `app/page.tsx` -> `src/NextAppClient.tsx` -> `src/App.tsx`
- **Components**: `src/components/setup/*`, `src/components/game/*`, `ReviewScreen.tsx`
- **Responsibilities**: Display narrative, status, storyboard images/videos; collect player choices and custom inputs.

### 3.2 Application Logic Layer
- **Core Controller**: `src/hooks/useGameActions.ts`
- **Global Stores**: `src/store/gameStore.ts`, `uiStore.ts`, `settingsStore.ts`
- **Responsibilities**: Workflow orchestration, state progression, error fallback, concurrency control.

### 3.3 AI Service Layer
- `src/services/aiService.ts`: Unifies text/image/video API calls.
- `src/prompts/gamePrompts.ts`: Assembles structured prompts.
- **Key Strategy**: Text returns first; action rounds generate an image first, which is then used as the first frame for the video; fallback uses the previous frame upon failure.

### 3.4 Backend API Layer (Next Route Handlers)
- `app/api/ai/text`: LLM generates narrative JSON.
- `app/api/ai/image`: Gemini image generation.
- `app/api/ai/test`: Model connectivity testing.
- `app/api/doubao/proxy`: Text proxy.
- `app/api/doubao/images/generations`: Image proxy.
- `app/api/upload_image`: Image upload relay.
- `app/api/video/join`: End-game video stitching.
- `app/api/logs/*` + `app/api/log`: Structured log writing and downloading.

### 3.5 Infrastructure Layer
- `src/server/logger.ts`: Request context, unified response, error logging.
- `src/shared/logging.ts`: Common field definitions, redaction functions, ID generators.
- `src/components/LoggingBootstrap.tsx`: Frontend exception capture and Trace ID injection.
- `middleware.ts`: Compatibility for legacy Vite static asset routes.

## 4. Core Request Flow

This project involves complex API proxies, fallbacks, asynchronous task polling, and image relay mechanisms. Below is the complete underlying execution flow after a player initiates an action.

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant Hook as useGameActions
    participant AI as aiService
    participant Next as Next API Route
    participant Store as Zustand Store
    participant Log as Full-Stack Logger

    U->>Hook: Input Action (e.g., "Go to Tavern")
    Hook->>Store: Set isLoading=true, update chat history
    Hook->>AI: callAI(messages, systemPrompt)

    %% --- 1. LLM Reasoning Phase ---
    rect rgb(240, 248, 255)
        Note over Hook,Next: [1] LLM Reasoning Phase
        alt Engine is Gemini
            AI->>Next: POST /api/ai/text
            Next->>External LLM: Call Gemini API
            External LLM-->>Next: Return JSON (Narrative & State)
            Next-->>AI: Return parsed text
        else Engine is DeepSeek
            AI->>External LLM: Direct fetch (https://api.deepseek.com)
            External LLM-->>AI: Return JSON (Narrative & State)
        end
        AI->>Log: Async report LLM result & latency (Logger.logInteraction)
    end

    %% --- 2. State Parsing & UI Update Phase ---
    rect rgb(255, 245, 238)
        Note over Hook,Store: [2] State Sync & Update
        Hook->>Hook: Try parsing JSON (handle markdown & prefixes)
        Hook->>Store: Update: HP/Sanity, Inventory, Rule warnings
        Hook->>Store: Advance chapter/round, update map nodes
        Hook->>Store: Append temporary StoryboardItem placeholder
    end

    %% --- 3. Image Generation & Fallback Phase ---
    rect rgb(245, 255, 245)
        Note over Hook,Next: [3] Image Generation Phase
        Hook->>AI: generateImage(next_static_prompt)
        alt Primary Engine is Doubao
            AI->>Next: POST /api/doubao/images/generations
            Next->>External Model: Call Volcengine Ark
            External Model-->>Next: imageUrl or Base64
            Next-->>AI: Return final URL
        end
        opt If Doubao fails OR Primary is Gemini
            AI->>Next: POST /api/ai/image (Fallback)
            Next->>External Model: Call Gemini Image
            External Model-->>Next: imageUrl
            Next-->>AI: Return imageUrl
        end
        AI->>Log: Async report Image result (Logger.logInteraction)
        Hook->>Store: Update image URL in placeholder
    end

    %% --- 4. Video Generation & Polling Phase ---
    rect rgb(253, 245, 230)
        Note over Hook,Next: [4] Video Generation Phase (if configured)
        Hook->>AI: generateVideo(prompt, startImageUrl)
        opt Start image is local Base64
            AI->>Next: POST /api/upload_image (Relay base64 to public URL)
            Next-->>AI: Return public image URL
        end
        
        AI->>Next: POST /api/doubao/proxy (Create Gen Task)
        Next->>External Model: Send Video Prompt + Init Image
        External Model-->>Next: Return Task ID
        Next-->>AI: Task ID
        
        loop Poll every 5s (Max 10 mins)
            AI->>Next: GET /api/doubao/proxy (Query Task ID status)
            Next->>External Model: Status Query
            External Model-->>Next: running / succeeded / failed
            Next-->>AI: Current status & data
        end
        
        AI->>Log: Async report Video result (Logger.logInteraction)
        Hook->>Store: Write video URL to placeholder, dismiss Loading
    end
```

### 4.1 Flow Detail Analysis
- **Text & Logic Reasoning (LLM)**: If configured with `DeepSeek`, the frontend `aiService.ts` calls the official `api.deepseek.com` directly. If `Gemini`, it routes through Next.js `/api/ai/text`. Both trigger telemetry via `Logger.logInteraction`.
- **Image Generation & Fallback**: Prioritizes the configured model (e.g., Doubao). Upon failure (auth error, timeout, or safety violation), it gracefully falls back to `Gemini Image` to ensure uninterrupted gameplay.
- **Base64 Image Relay for Video**: Doubao's video API requires a public URL, not Base64. Thus, if the frame is Base64, `aiService` implicitly calls `/api/upload_image` to cache it server-side and retrieve a temporary URL.
- **Video Task Long Polling**: Since high-quality video generation takes time, it uses an async pattern: "Submit Task -> Get Task ID -> `while` loop poll every 5s -> Extract `video_url`".

### 4.2 Chapter Progression Rules (Current Implementation)
- Opening guide storyboard is fixed as `chapter 0 / step 0`.
- Formal interaction: Each player action counts as 1 round.
- Advances 1 chapter every 4 rounds (`1 -> 2 -> 3 -> 4`, then reset).
- Exceeding total chosen chapters transitions the flow to the ending state.

## 5. Logging & Observability

### 5.1 Common Fields
- `timestamp`, `level`, `environment`
- `traceId`, `requestId`
- `sessionId`, `userId` (optional)
- `source` (frontend/backend)

### 5.2 Frontend Collection
- **Entry**: `LoggingBootstrap`
- **Coverage**: `window.onerror`, `unhandledrejection`, resource failures, breadcrumb clicks, request latency.
- **Auto-injected Headers**: `x-trace-id`, `x-request-id`, `x-session-id`, `x-user-id`.

### 5.3 Backend Collection
- `createRequestContext` uniformly extracts tracing info.
- `respondJson/respondError` automatically logs access and errors.
- External API calls record URL, status code, latency, and failure summaries.

### 5.4 Redaction Rules
- **DO NOT log**: Passwords, Tokens, Cookies, Authorization, API Keys, etc.
- Replaces high-risk strings to ensure logs are usable but secure.

## 6. Directory Structure (Current)

```text
What-if_Video0317/
├── public/                 # [Static Assets] Global icons, public resources, etc.
├── app/                    # [Server App Layer] Next.js Route Gateway & SSR Entry
│   ├── api/                # [Backend API Layer] Route Handlers
│   │   ├── ai/             # AI Model Dispatch Gateway
│   │   │   ├── image/      # Image generation proxy endpoint
│   │   │   ├── test/       # API connectivity probe endpoint
│   │   │   └── text/       # Narrative & logic reasoning proxy endpoint
│   │   ├── doubao/         # Dedicated Doubao model proxy
│   │   │   ├── images/     # Image generation proxy
│   │   │   └── proxy/      # Text & conversation proxy
│   │   ├── log/            # Log file download server endpoint
│   │   ├── logs/           # Frontend log ingestion endpoints (test & interaction)
│   │   ├── upload_image/   # Local image upload relay endpoint
│   │   └── video/join/     # Video clip stitching service
│   ├── layout.tsx          # Global Root Layout (Styles, Metadata, Fonts)
│   └── page.tsx            # Home route entry (Mounts React container)
├── src/                    # [Client App Layer] Core Frontend Code
│   ├── components/         # [Presentation Layer] React UI Components
│   │   ├── game/           # Core Game Interaction Components
│   │   │   ├── GameOverOverlay.tsx # Game over / settlement overlay
│   │   │   └── MainGameUI.tsx      # Main gameplay UI (Narrative, Choices)
│   │   ├── setup/          # Initialization & Configuration
│   │   │   ├── ApiSetup.tsx        # API Key & param setup panel
│   │   │   ├── ApiSpeedTest.tsx    # API speed & connectivity test panel
│   │   │   ├── GameSetup.tsx       # Initial game params (Worldview, Chapters)
│   │   │   └── LanguageSetup.tsx   # UI Language toggle
│   │   ├── BackgroundEffects.tsx   # Dynamic background & VFX
│   │   ├── BBCodeRenderer.tsx      # Rich text renderer (BBCode parsing)
│   │   ├── LoggingBootstrap.tsx    # Exception monitor & Trace ID injector
│   │   ├── MapPanel.tsx            # In-game map & inventory panel
│   │   ├── ReviewScreen.tsx        # Journey review page (History & Choices)
│   │   └── VideoScreen.tsx         # Full run video playback page
│   ├── hooks/              # [Logic Layer] Custom React Hooks
│   │   └── useGameActions.ts       # Core Game State Machine Engine (AI Orchestration)
│   ├── prompts/            # [AI Orchestration Layer] Prompt Assembly
│   │   └── gamePrompts.ts          # Worldview & structured Prompts (Text/Image/Video)
│   ├── server/             # [Infrastructure] Shared Backend Logic (for Route Handlers)
│   │   ├── logger.ts               # Backend structured logger (File I/O, Tracing)
│   │   └── utils.ts                # Backend utilities (Retry mechanism, validation)
│   ├── services/           # [Proxy Layer] Frontend Data & Service Proxies
│   │   └── aiService.ts            # Unified AI dispatcher (Handles API differences)
│   ├── shared/             # [Core Domain Model] Shared Types & Constants
│   │   └── logging.ts              # Log models, redaction rules, ID generators
│   ├── store/              # [Logic Layer] Global State Management (Zustand)
│   │   ├── gameStore.ts            # Game state (Narrative, Rounds, Inventory)
│   │   ├── settingsStore.ts        # Config state (API Keys, Model Selection)
│   │   └── uiStore.ts              # UI state (Modals, Fullscreen, Panels)
│   ├── utils/              # [Infrastructure] Pure Functions & Tools
│   │   ├── gameUtils.ts            # Game calculation & string parsing utilities
│   │   └── logger.ts               # Frontend log reporter (sendBeacon / Fetch fallback)
│   ├── App.tsx             # Root React Component (Initialization)
│   ├── NextAppClient.tsx   # Next.js & React mounting bridge
│   ├── constants.ts        # Global static constants (Defaults, Error codes)
│   ├── main.tsx            # (Legacy) Vite build entry
│   ├── types.ts            # Global TypeScript types & interfaces
│   └── index.css           # Global Tailwind CSS
├── middleware.ts           # [Infrastructure] Next.js Middleware (Vite compat)
├── next.config.ts          # Next.js build config (Rewrites, external packages)
├── postcss.config.mjs      # PostCSS & Tailwind v4 config
└── package.json            # Dependencies, versions, and scripts (dev, build, start)
```

## 7. Screenshot Placement (docs/images)
- Model Setup: `docs/images/setup-api-config.png`
- Main Game UI: `docs/images/game-main-ui.png`
- Review Journey: `docs/images/review-journey.png`
- Log Sample: `docs/images/log-structure-sample.png`

![Model Configuration Page](docs/images/setup-api-config.png)
![Main Game Interface](docs/images/game-main-ui.png)
![Review Journey](docs/images/review-journey.png)
![Log Structure Sample](docs/images/log-structure-sample.png)

---
<br/>

# 系统架构文档 (ARCHITECTURE)

## 1. 技术栈
- **全栈框架**: Next.js 15 (App Router) + React 19 + TypeScript
- **样式方案**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **状态管理**: Zustand (`gameStore` / `uiStore` / `settingsStore`)
- **动画**: Motion (`motion`)
- **AI 接入**: `@google/genai` + Fetch (DeepSeek/Doubao)
- **视频拼接**: `fluent-ffmpeg` + `@ffmpeg-installer/ffmpeg` + `@ffprobe-installer/ffprobe`
- **日志体系**: 前后端结构化日志 + Trace/Request 追踪 + 敏感信息脱敏

## 2. 总体架构图

```mermaid
graph TB
    subgraph Client["客户端 (浏览器 / 移动端)"]
        User(("用户"))
        subgraph UI["表现层 (React UI)"]
            Page["页面容器 (app/page.tsx)"]
            GameUI["游戏主界面 (MainGameUI)"]
            SetupUI["配置面板 (ApiSetup/GameSetup)"]
            LogBoot["异常监控 (LoggingBootstrap)"]
        end
        
        subgraph Logic["应用逻辑层 (Hooks & Store)"]
            Controller["流程引擎 (useGameActions)"]
            Zustand["状态管理 (Zustand)"]
        end

        subgraph Service["前端服务层 (Services)"]
            AIService["AI 调用代理 (aiService)"]
            FrontLogger["前端日志器 (utils/logger)"]
        end

        User --> Page
        Page --> SetupUI
        SetupUI --> GameUI
        GameUI --> Controller
        LogBoot --> FrontLogger
        Controller <--> Zustand
        Controller --> AIService
    end

    subgraph Server["服务端 (Next.js Node.js 环境)"]
        subgraph API_Gateway["API 路由网关 (Route Handlers)"]
            TextRoute["文本生成路由 (/api/ai/text)"]
            ImageRoute["图像生成路由 (/api/ai/image)"]
            VideoRoute["视频拼接路由 (/api/video/join)"]
            LogRoute["日志聚合路由 (/api/logs/*)"]
        end

        subgraph Server_Logic["后端服务层 (Server Logic)"]
            Logger["结构化日志系统 (server/logger)"]
            Context["请求追踪 (shared/logging)"]
            FFmpeg["多媒体处理引擎 (FFmpeg)"]
        end
        
        AIService -->|HTTP 请求| TextRoute
        AIService -->|HTTP 请求| ImageRoute
        AIService -->|HTTP 请求| VideoRoute
        FrontLogger -->|sendBeacon/Fetch| LogRoute
        
        TextRoute --> Logger
        ImageRoute --> Logger
        VideoRoute --> FFmpeg
        LogRoute --> Logger
    end

    subgraph External["外部基础设施 (第三方服务)"]
        Gemini["Google Gemini (图文生成)"]
        DeepSeek["DeepSeek API (逻辑推理)"]
        Doubao["字节豆包 API (视觉与语言)"]
        LogFS[("本地日志存储 (JSONL)")]
    end

    TextRoute -->|API Call| DeepSeek
    TextRoute -->|API Call| Doubao
    ImageRoute -->|API Call| Gemini
    Logger -->|文件 I/O| LogFS
```

## 2.1 线上部署形态
- **部署方式**：前端页面与 Next.js Route Handlers 统一承载在同一套全栈 Web 应用中。
- **部署平台**：Vercel
- **公网入口**：`https://whatif-video.vercel.app`
- **架构说明**：当前线上实例延续本文描述的单仓、同域、前后端一体化架构，因此公网环境下仍遵循相同的请求链路与 API 边界。

## 3. 分层与职责

### 3.1 表现层 (UI)
- 入口：`app/page.tsx` -> `src/NextAppClient.tsx` -> `src/App.tsx`
- 组件层：`src/components/setup/*`、`src/components/game/*`、`ReviewScreen.tsx`
- 职责：展示剧情、状态、分镜图像/视频；收集玩家选择与自定义输入

### 3.2 应用逻辑层
- 核心控制器：`src/hooks/useGameActions.ts`
- 全局状态：`src/store/gameStore.ts`、`uiStore.ts`、`settingsStore.ts`
- 职责：流程编排、状态推进、错误兜底、并发控制

### 3.3 AI 服务层
- `src/services/aiService.ts` 统一封装文本/图像/视频调用
- `src/prompts/gamePrompts.ts` 负责结构化提示词组装
- 关键策略：文本先返回；行动回合先产出当轮图片，再以该轮图片作为视频首帧；失败降级沿用上一帧

### 3.4 后端 API 层 (Next Route Handlers)
- `app/api/ai/text`：LLM 生成剧情 JSON
- `app/api/ai/image`：Gemini 图像生成
- `app/api/ai/test`：模型连通性测试
- `app/api/doubao/proxy`：文本代理
- `app/api/doubao/images/generations`：图像代理
- `app/api/upload_image`：图像上传中转
- `app/api/video/join`：通关视频拼接
- `app/api/logs/*` + `app/api/log`：结构化日志写入与下载

### 3.5 基础设施层
- `src/server/logger.ts`：请求上下文、统一响应、错误日志
- `src/shared/logging.ts`：通用字段定义、脱敏函数、ID 生成
- `src/components/LoggingBootstrap.tsx`：前端异常采集与请求追踪头注入
- `middleware.ts`：兼容旧 Vite 资源路径

## 4. 核心请求链路 (Core Request Flow)

本项目中存在复杂的 API 代理、服务降级（Fallback）、异步任务轮询（Polling）以及图像中转机制。以下是玩家发起一次行动后，系统完整的底层执行链路。

```mermaid
sequenceDiagram
    autonumber
    participant U as User (用户)
    participant Hook as useGameActions
    participant AI as aiService
    participant Next as Next API Route
    participant Store as Zustand Store
    participant Log as 前后端日志系统

    U->>Hook: 输入动作 (如："前往酒馆")
    Hook->>Store: 设置 isLoading=true，更新聊天历史
    Hook->>AI: callAI(messages, systemPrompt)

    %% --- 1. LLM 文本推理阶段 ---
    rect rgb(240, 248, 255)
        Note over Hook,Next: [1] LLM 推理阶段
        alt 引擎为 Gemini
            AI->>Next: POST /api/ai/text
            Next->>External LLM: 调用 Gemini 接口
            External LLM-->>Next: 返回剧情与状态更新 JSON
            Next-->>AI: 返回解析后的文本
        else 引擎为 DeepSeek
            AI->>External LLM: 直接发起 fetch (https://api.deepseek.com)
            External LLM-->>AI: 返回剧情与状态更新 JSON
        end
        AI->>Log: 异步上报 LLM 调用结果与耗时 (Logger.logInteraction)
    end

    %% --- 2. 状态解析与 UI 更新阶段 ---
    rect rgb(255, 245, 238)
        Note over Hook,Store: [2] 状态同步与更新
        Hook->>Hook: 尝试提取 JSON (处理 markdown 块及前后缀)
        Hook->>Store: 更新：HP/理智值、背包增删、违规警告
        Hook->>Store: 推进章节/轮数、更新地图节点与连线
        Hook->>Store: 追加临时分镜占位符 (StoryboardItem)
    end

    %% --- 3. 图像生成与降级阶段 ---
    rect rgb(245, 255, 245)
        Note over Hook,Next: [3] 图像生成阶段
        Hook->>AI: generateImage(next_static_prompt)
        alt 首选引擎为 Doubao
            AI->>Next: POST /api/doubao/images/generations
            Next->>External Model: 调用火山方舟 (Ark)
            External Model-->>Next: imageUrl 或 Base64
            Next-->>AI: 返回最终 URL
        end
        opt 如果 Doubao 生成失败 或 首选为 Gemini
            AI->>Next: POST /api/ai/image (Fallback 降级)
            Next->>External Model: 调用 Gemini Image
            External Model-->>Next: imageUrl
            Next-->>AI: 返回 imageUrl
        end
        AI->>Log: 异步上报 Image 调用结果 (Logger.logInteraction)
        Hook->>Store: 更新占位符中的图片地址
    end

    %% --- 4. 视频生成与轮询阶段 ---
    rect rgb(253, 245, 230)
        Note over Hook,Next: [4] 视频生成阶段 (如已配置 Video API)
        Hook->>AI: generateVideo(prompt, startImageUrl)
        opt 起始图为本地 Base64 格式
            AI->>Next: POST /api/upload_image (上传 base64 转公网 URL)
            Next-->>AI: 返回公网图片 URL
        end
        
        AI->>Next: POST /api/doubao/proxy (创建生成任务)
        Next->>External Model: 发送视频生成 Prompt + 垫图
        External Model-->>Next: 返回 Task ID
        Next-->>AI: Task ID
        
        loop 每隔 5 秒轮询 (最长 10 分钟)
            AI->>Next: GET /api/doubao/proxy (查询 Task ID 状态)
            Next->>External Model: 状态查询
            External Model-->>Next: running / succeeded / failed
            Next-->>AI: 当前状态及数据
        end
        
        AI->>Log: 异步上报 Video 调用结果 (Logger.logInteraction)
        Hook->>Store: 将视频 URL 写入对应分镜，解除 Loading
    end
```

### 4.1 链路细节解析
- **文本与逻辑推理 (LLM)**：如果配置的是 `DeepSeek` 模型，前端 `aiService.ts` 会直接调用官方 `api.deepseek.com` 接口。如果配置的是 `Gemini`，则会经过 Next.js 的 `/api/ai/text` 路由转发。无论哪种方式，只要调用结束，都会触发 `Logger.logInteraction` 遥测埋点。
- **图像生成与容灾回退 (Fallback)**：系统优先尝试使用玩家配置的图像模型（如豆包）。一旦豆包代理抛出错误（例如鉴权失败、超时或生成违规内容），系统会在底层捕获异常，并静默回退（Fallback）使用后备的 `Gemini Image` 接口以保证游戏不断流。
- **视频生成的 Base64 中转**：豆包的视频生成 API 不接受纯 Base64 的超长字符串，仅接受可访问的公网 Image URL。因此，如果当前帧是由部分大模型直接返回的 Base64 编码，`aiService` 会在提交视频任务前，隐式调用 `/api/upload_image` 将其暂存至服务器并换取临时公网 URL。
- **视频任务长轮询 (Polling)**：因为高质量视频生成耗时较长，前端采用“提交任务获取 Task ID -> `while` 循环轮询任务状态（间隔 5 秒） -> 解析出最终 `video_url`” 的异步模式。

### 4.2 章节推进规则（当前实现）
- 开局导引分镜固定记为 `chapter 0 / step 0`。
- 进入正式交互后，每次玩家行动计为 1 轮。
- 每 4 轮推进 1 个章节（`1 -> 2 -> 3 -> 4` 后进入下一章并重置轮数）。
- 当下一章将超过用户开局选择的总章节数时，流程进入结束态，不再继续交互。

## 5. 日志与可观测性

### 5.1 通用字段
- `timestamp`、`level`、`environment`
- `traceId`、`requestId`
- `sessionId`、`userId`（可选）
- `source`（frontend/backend）

### 5.2 前端采集
- 入口：`LoggingBootstrap`
- 覆盖：`window.onerror`、`unhandledrejection`、资源加载失败、点击面包屑、HTTP 请求耗时与状态
- 请求头自动注入：`x-trace-id`、`x-request-id`、`x-session-id`、`x-user-id`

### 5.3 后端采集
- `createRequestContext` 统一提取追踪信息
- `respondJson/respondError` 自动记录访问日志与错误日志
- 外部 API 调用记录 URL、状态码、耗时、失败响应摘要

### 5.4 脱敏红线
- 不记录：密码、Token、Cookie、Authorization、API Key 等敏感字段
- 对高风险字符串进行替换，确保日志可用但不泄密

## 6. 目录结构（当前）

```text
What-if_Video0317/
├── public/                 # [静态资源层] 全局图标、公共资源等
├── app/                    # [服务端应用层] Next.js 路由网关与服务端渲染入口
│   ├── api/                # [后端接口层] API 路由处理器 (Route Handlers)
│   │   ├── ai/             # AI 模型调度接口网关
│   │   │   ├── image/      # 图生图/文生图代理端点
│   │   │   ├── test/       # API 连通性探测端点
│   │   │   └── text/       # 剧情生成与逻辑推理代理端点
│   │   ├── doubao/         # 豆包模型专用代理接口
│   │   │   ├── images/     # 图像生成接口代理
│   │   │   └── proxy/      # 文本与对话接口代理
│   │   ├── log/            # 日志文件下载服务端点
│   │   ├── logs/           # 前端日志上报聚合接口 (包含 test 与 interaction 行为)
│   │   ├── upload_image/   # 本地图像上传中转服务端点
│   │   └── video/join/     # 视频片段合并与生成服务
│   ├── layout.tsx          # 全局根布局 (注入全局样式、Metadata 与字体)
│   └── page.tsx            # 首页路由入口 (挂载客户端 React 容器)
├── src/                    # [客户端应用层] 前端核心代码目录
│   ├── components/         # [表现层] React UI 组件库
│   │   ├── game/           # 游戏核心交互组件
│   │   │   ├── GameOverOverlay.tsx # 游戏结束/通关结算覆盖层
│   │   │   └── MainGameUI.tsx      # 核心游玩界面 (剧情展示、选择面板)
│   │   ├── setup/          # 初始化与配置组件
│   │   │   ├── ApiSetup.tsx        # 模型 API Key 与基础参数设置面板
│   │   │   ├── ApiSpeedTest.tsx    # API 测速与连通性检测面板
│   │   │   ├── GameSetup.tsx       # 游戏开局参数 (世界观、章节数) 配置
│   │   │   └── LanguageSetup.tsx   # 界面语言切换组件
│   │   ├── BackgroundEffects.tsx   # 动态背景与环境特效渲染
│   │   ├── BBCodeRenderer.tsx      # 游戏富文本渲染器 (BBCode 样式解析)
│   │   ├── LoggingBootstrap.tsx    # 异常监控捕获器与追踪 ID 注入器 (前端日志入口)
│   │   ├── MapPanel.tsx            # 游戏内地图或背包状态面板
│   │   ├── ReviewScreen.tsx        # 旅程回顾页面 (展示历史分镜与选择)
│   │   └── VideoScreen.tsx         # 通关后全流程视频播放页
│   ├── hooks/              # [应用逻辑层] 自定义 React Hooks
│   │   └── useGameActions.ts       # 核心游戏状态机引擎 (处理 AI 编排、章节流转、边界判定)
│   ├── prompts/            # [AI 编排层] 提示词与上下文组装
│   │   └── gamePrompts.ts          # 世界观定义与各类场景结构化 Prompt (文本/图像/视频)
│   ├── server/             # [基础设施层] 后端共享逻辑与工具 (供 API 路由使用)
│   │   ├── logger.ts               # 后端结构化日志服务 (文件 I/O、Trace 记录与自动响应)
│   │   └── utils.ts                # 后端基础工具 (请求重试机制、目录与文件校验等)
│   ├── services/           # [服务代理层] 前端数据请求与服务代理
│   │   └── aiService.ts            # AI 能力统一调度层 (屏蔽具体接口差异，分发多媒体任务)
│   ├── shared/             # [核心领域模型] 前后端共享类型与常量
│   │   └── logging.ts              # 日志核心模型定义、敏感数据脱敏规则、全局 ID 生成器
│   ├── store/              # [应用逻辑层] 全局状态管理中心 (Zustand)
│   │   ├── gameStore.ts            # 游戏流程状态 (核心剧情、回合数、当前属性、物品库)
│   │   ├── settingsStore.ts        # 全局配置状态 (API Key、模型选择、偏好设置)
│   │   └── uiStore.ts              # 界面 UI 状态 (弹窗开关、全屏状态、面板切换)
│   ├── utils/              # [基础设施层] 纯函数与前端工具集
│   │   ├── gameUtils.ts            # 游戏计算逻辑与字符串处理辅助函数
│   │   └── logger.ts               # 前端日志上报器封装 (支持 sendBeacon / nativeFetch 降级)
│   ├── App.tsx             # 前端应用根组件 (应用初始化与顶层状态注入)
│   ├── NextAppClient.tsx   # Next.js 与 React 挂载桥接层 (适配客户端渲染)
│   ├── constants.ts        # 全局静态常量 (如默认配置、错误码定义等)
│   ├── main.tsx            # (遗留) Vite 构建的挂载入口
│   ├── types.ts            # 全局 TypeScript 类型与接口声明
│   └── index.css           # 全局 Tailwind CSS 样式文件
├── middleware.ts           # [基础设施层] Next.js 中间件 (处理旧版 Vite 静态资源兼容路由)
├── next.config.ts          # Next.js 核心构建配置 (路由重写、外部包豁免等)
├── postcss.config.mjs      # PostCSS 与 Tailwind v4 构建流配置
└── package.json            # 项目依赖声明、版本锁定与执行脚本配置 (开发、构建、启动)
```

## 7. 截图位（请放到 docs/images）
- 模型配置页：`docs/images/setup-api-config.png`
- 主游戏页：`docs/images/game-main-ui.png`
- 回顾旅程页：`docs/images/review-journey.png`
- 日志样例：`docs/images/log-structure-sample.png`

![模型配置页](docs/images/setup-api-config.png)
![主游戏界面](docs/images/game-main-ui.png)
![回顾旅程](docs/images/review-journey.png)
![日志结构样例](docs/images/log-structure-sample.png)
