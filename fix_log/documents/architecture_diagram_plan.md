# 计划：系统架构图解释与 PPT 更新

## 1. 解释：什么叫做系统架构图 (System Architecture Diagram)?

**系统架构图**是软件工程中用于从宏观抽象层面展示系统内部结构的视觉模型。它就像是建筑的“设计蓝图”，主要用于说明以下几个核心问题：

1. **组件划分 (Components)**：系统包含哪些核心模块（如前端 UI、状态机、代理服务器、外部数据库或 API）。
2. **职责边界 (Responsibilities)**：明确各个模块的功能定位（例如：前端只负责渲染和状态维护，代理层负责转发和重试，LLM 负责逻辑推理）。
3. **数据流向 (Data Flow)**：展示数据是如何在系统中产生、传递、处理和消费的（例如：玩家输入 -> 代理转发 -> AI 处理 -> 状态更新 -> 视图重新渲染）。
4. **系统分层 (Layering)**：通常按照“前端表示层”、“后端服务/中间件层”和“底层/外部依赖层”进行分层，展现系统的解耦设计。

在本次毕设答辩的 PPT 中，系统架构图是最重要的一页（通常是评委最爱提问的地方）。一个优秀的架构图不仅要画出“连线”，更要突出你的**技术难点和创新点**（如：如何解决 API 超时？如何保证文本和地图的状态不冲突？）。

## 2. 当前状态分析 (Current State Analysis)

目前 `PPT_OUTLINE.md` 中 Slide 4 的系统架构图是一张简单的从左到右（`graph LR`）的单向流程图。
**存在的问题**：

* 缺乏明显的**分层结构**（未区分前端、代理服务器、外部 AI 服务）。

* 没有体现出 **Global State Store** 作为“真理来源 (Source of Truth)”如何集中控制 UI 和地图的复杂联动。

* 没有展现出日志收集 (`MetricsCollector`) 和上下文注入 (RAG) 的闭环过程。

## 3. 提出的修改建议 (Proposed Changes)

我计划修改 `PPT_OUTLINE.md` 文件，将 Slide 4 中的旧 Mermaid 图替换为一张**全新设计的分层架构图**。

### 新架构图设计思路：

采用垂直或分块布局（`graph TD` 配合 `subgraph`），将系统分为三个明确的层级：

1. **前端交互层 (Frontend)**：包含终端风格 UI、D3.js 矢量地图、以及核心的全局状态机 (Global State Store)。
2. **代理调度层 (Backend Proxy)**：包含 Node.js Proxy（体现指数退避重试逻辑）和 Metrics Collector（日志记录）。
3. **外部 AI 服务层 (External Services)**：包含 DeepSeek/Gemini (处理 JSON 逻辑) 和 Doubao (处理图像)。

### 具体更新内容 (将写入 PPT\_OUTLINE.md)：

```mermaid
graph TD
    %% 定义样式
    classDef frontend fill:#eef2ff,stroke:#3b82f6,stroke-width:2px;
    classDef backend fill:#f0fdf4,stroke:#6366f1,stroke-width:2px;
    classDef external fill:#fdf4ff,stroke:#8b5cf6,stroke-width:2px;
    classDef state fill:#fef3c7,stroke:#d946ef,stroke-width:2px,stroke-dasharray: 5 5;

    subgraph Frontend ["前端交互层 (React + Vite)"]
        UI["终端风格 UI\n(BBCode 渲染)"]:::frontend
        Map["D3.js 矢量动态地图\n(天气滤镜联动)"]:::frontend
        State[("Global State Store\n(真理来源: 统一状态机)")]:::state
    end

    subgraph Backend ["代理调度层 (Node.js Express)"]
        Proxy["API 代理网关\n(120s 超时控制 / 指数退避)"]:::backend
        Logger["Metrics Collector\n(性能日志上报)"]:::backend
    end

    subgraph External ["外部双模态 AI 服务层"]
        LLM["DeepSeek / Gemini\n(文本推理 & 规则判定)"]:::external
        AIGC["Doubao Image Gen\n(2K 场景图像异步生成)"]:::external
    end

    %% 数据流转关系
    User((玩家输入)) -->|Action| UI
    UI -->|请求数据流| Proxy
    Proxy -->|异步文本请求| LLM
    Proxy -->|异步图像请求| AIGC
    Proxy -.->|写入本地日志| Logger
    
    LLM -->|返回结构化 JSON| State
    AIGC -->|返回 Image URL| UI
    
    State -->|状态单向数据流 (HP/违规)| UI
    State -->|拓扑同步 (坐标/节点状态)| Map
    State -.->|上下文历史注入 (RAG)| Proxy
```

## 4. 验证步骤 (Verification)

1. 确认该解释是否清晰易懂。
2. 确认新的 Mermaid 语法在 Markdown 中能够正确渲染，且包含了项目中提到的所有关键技术点（解耦、状态一致性、重试机制）。

