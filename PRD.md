# Product Requirements Document (PRD)
> **Note**: Scroll down for the Chinese version. (中文版请向下滚动)

## 1. Product Overview
- **Product Name**: What-if (AI-Driven Interactive Narrative Game)
- **Product Goal**: Provide a highly freeform adventure experience combining text, images, and video, supporting free text input from players with real-time narrative and visual feedback.
- **Delivery Format**: Next.js full-stack Web Application (monorepo, frontend and backend deployed on the same origin).
- **Deployment Status**: The current public instance is deployed on Vercel and available at `https://whatif-video.vercel.app`.

## 2. Target Audience
| User Type | Primary Needs | Core Benefits |
|---|---|---|
| TRPG / Tabletop Players | Non-scripted, divergent storyline progression | Realistic free exploration and state feedback |
| Visual Novel Players | Synchronized immersion of text and visuals | High immersion and reviewable storyboard |
| Content Creators | Reusable, variable narrative assets | Rapid generation of differentiated content |

## 3. Core Feature Scope

### 3.1 Initialization & Configuration
- Language Selection: Chinese / English.
- Model Configuration:
  - Text Model: Gemini / DeepSeek
  - Image Model: Gemini / Doubao
  - Video Model: Doubao
- API Key Strategy:
  - Users can input corresponding Keys directly on the setup page;
  - Requests are uniformly routed through backend Route Handlers to call external models.

### 3.2 Core Gameplay
- AI Dynamic Narrative: Returns narrative text, state changes, and candidate options.
- State System: HP, rule penalties, time/weather effects, backpack items, dynamic map.
- Chapter Pacing: The opening guide storyboard is `ch0`; formal gameplay advances 1 chapter every 4 interaction rounds; enters the ending flow after exceeding the total chapters selected by the player.
- Multiple Endings: Generates different endings based on process behaviors and final state results.

### 3.3 Multimodal Generation
- Image Generation: Generates static scene images based on narrative storyboard prompts.
- Video Generation: Generates the current round's image first, then uses it as the first frame sent to the video model to expand into a dynamic shot.
- Completion Stitching: Concatenates video clips after the game ends to form a complete review video.

### 3.4 Logging & Observability
- Frontend:
  - Automatically captures JS exceptions, unhandled Promises, resource loading failures, and user breadcrumb clicks.
  - Injects `x-trace-id` / `x-request-id` / `x-session-id` / `x-user-id` into requests.
- Backend:
  - Uniformly records access logs, exception logs, and external API call logs (URL / Status Code / Latency).
  - Passes Trace IDs through response headers, ingestion logs record `sessionId/userId` to support end-to-end trace retrieval.
- Security:
  - Redacts sensitive fields in logs; does not record passwords, Tokens, Cookies, API Keys, etc.

## 4. Current System Flow (Implementation Alignment)

### 4.1 Main Interaction Flow
1. Player inputs an action (preset option or free text).
2. Frontend calls `/api/ai/text` to get narrative and state updates.
3. Frontend advances rounds (4 rounds per chapter) and chapter state based on local rules and renders text.
4. Calls `/api/ai/image` to generate the current round's scene image and update the storyboard.
5. Triggers video generation (Doubao) using the current round's image as the first frame; enters `/api/video/join` for stitching after all rounds are completed.

### 4.2 Model Testing Flow
- "Test and Continue" triggers model connectivity validation:
  - Text model validation (Gemini/DeepSeek)
  - Image model validation (Gemini/Doubao)
  - Video model validation (Doubao configuration)

## 5. Non-Functional Requirements
- Availability: Main interaction flow can degrade gracefully upon single-point failure (e.g., reusing the previous frame image).
- Observability: Any exception can link frontend and backend logs via `traceId/requestId`.
- Security: Sensitive info is excluded from logs; external call errors only record necessary context.
- Compatibility: Retains compatible interception logic for legacy Vite entry requests (during migration).

## 6. Acceptance Criteria
- **Flow Closed-Loop**: Users can complete the full process: "Config -> Start -> Interact -> Ending -> Review".
- **API Stability**: Core API routes (`/api/ai/*`, `/api/doubao/*`, `/api/video/join`) are available.
- **Log Integrity**: Frontend and backend logs contain unified fields and can be queried by `traceId/requestId`.
- **Online Accessibility**: The public deployment on Vercel remains reachable at `https://whatif-video.vercel.app`, and the main interaction flow is accessible from the Web entry.
- **Documentation Consistency**: README, ARCHITECTURE, and PRD are consistent regarding tech stack, directory structure, and flow descriptions.

## 7. Screenshot Requirements (For Documentation)
- `docs/images/setup-api-config.png`: Model Configuration Page
- `docs/images/game-main-ui.png`: Main Game Interface
- `docs/images/review-journey.png`: Review Journey Page
- `docs/images/log-structure-sample.png`: Log Field Sample

![Model Configuration Flow](docs/images/setup-api-config.png)
![Main Game Flow](docs/images/game-main-ui.png)
![Review and Stitching Flow](docs/images/review-journey.png)
![Log Structure and Trace Fields](docs/images/log-structure-sample.png)

---
<br/>

# 产品需求文档 (PRD)

## 1. 产品概述
- **产品名称**：What-if（AI 驱动互动叙事游戏）
- **产品目标**：提供“文本 + 图像 + 视频”联动的高自由度冒险体验，支持玩家自由输入并实时获得剧情与视觉反馈。
- **交付形态**：Next.js 前后端一体化 Web 应用（单仓库，前后端同域部署）。
- **部署状态**：当前公网实例已部署在 Vercel，访问地址为 `https://whatif-video.vercel.app`。

## 2. 目标用户
| 用户类型 | 主要诉求 | 核心收益 |
|---|---|---|
| TRPG/跑团玩家 | 非预设、可发散的剧情推进 | 真实自由探索与状态反馈 |
| 视觉小说玩家 | 文本与画面同步沉浸 | 高代入感与可回顾故事板 |
| 内容创作者 | 可复用、可变体的剧情素材 | 快速生成差异化内容 |

## 3. 核心功能范围

### 3.1 初始化与配置
- 语言选择：中文/英文。
- 模型配置：
  - 语言模型：Gemini / DeepSeek
  - 图片模型：Gemini / Doubao
  - 视频模型：Doubao
- API Key 填写策略：
  - 当前流程支持在配置页直接填写对应 Key；
  - 请求统一由后端 Route Handler 调用外部模型。

### 3.2 核心玩法
- AI 动态叙事：返回剧情文本、状态变化、候选选项。
- 状态系统：HP、规则惩罚、时间天气影响、背包道具、动态地图。
- 章节节奏：开局导引分镜为 `ch0`；正式游戏每 4 轮交互推进 1 章；超过玩家开局选择章节数后进入结局流程。
- 多结局：基于过程行为与状态结果产生不同结局。

### 3.3 多模态生成
- 图像生成：根据剧情分镜提示词生成静态场景图。
- 视频生成：每轮先生成当轮图片，再将该图片作为首帧发送给视频模型扩展为动态镜头。
- 通关拼接：游戏结束后拼接视频片段形成完整回顾视频。

### 3.4 日志与可观测性
- 前端：
  - 自动采集 JS 异常、Promise 未捕获、资源加载失败、用户点击面包屑。
  - 请求注入 `x-trace-id` / `x-request-id` / `x-session-id` / `x-user-id`。
- 后端：
  - 统一记录访问日志、异常日志、外部 API 调用日志（URL/状态码/耗时）。
  - 响应头透传追踪 ID，日志 ingestion 记录 `sessionId/userId`，支持端到端链路检索。
- 安全：
  - 日志对敏感字段执行脱敏，不记录密码、Token、Cookie、API Key 等。

## 4. 当前系统流程（实现对齐）

### 4.1 交互主流程
1. 玩家输入动作（选项或自由文本）。
2. 前端调用 `/api/ai/text` 获取剧情与状态更新。
3. 前端按本地规则推进轮数（每章 4 轮）与章节状态并渲染文本。
4. 调用 `/api/ai/image` 生成当轮场景图并更新分镜。
5. 以当轮图片作为首帧触发视频生成（Doubao），全部回合完成后进入 `/api/video/join` 拼接。

### 4.2 模型测试流程
- “测试并继续”触发模型连通性校验：
  - 文本模型校验（Gemini/DeepSeek）
  - 图像模型校验（Gemini/Doubao）
  - 视频模型校验（Doubao 配置）

## 5. 非功能性要求
- 可用性：主要交互流程出现单点失败时可降级继续（如沿用上一帧图）。
- 可观测性：任意异常可通过 `traceId/requestId` 串起前后端日志。
- 安全性：敏感信息不落日志，外部调用错误仅记录必要上下文。
- 兼容性：保留对旧 Vite 入口请求的兼容拦截逻辑（迁移期）。

## 6. 验收标准
- **流程闭环**：用户可完成“配置 -> 开局 -> 互动 -> 结局 -> 回顾”全流程。
- **接口稳定性**：核心 API 路由（`/api/ai/*`, `/api/doubao/*`, `/api/video/join`）可用。
- **日志完整性**：前后端日志含统一字段且可按 `traceId/requestId` 查询。
- **线上可访问性**：Vercel 上的公网部署实例 `https://whatif-video.vercel.app` 可访问，且主交互流程可由 Web 入口进入。
- **文档一致性**：README、ARCHITECTURE、PRD 对技术栈、目录、流程描述一致。

## 7. 本轮截图需求（用于文档）
- `docs/images/setup-api-config.png`：模型配置页
- `docs/images/game-main-ui.png`：主游戏界面
- `docs/images/review-journey.png`：回顾旅程页
- `docs/images/log-structure-sample.png`：日志字段样例

![模型配置流程](docs/images/setup-api-config.png)
![主游戏流程](docs/images/game-main-ui.png)
![回顾与拼接流程](docs/images/review-journey.png)
![日志结构与追踪字段](docs/images/log-structure-sample.png)
