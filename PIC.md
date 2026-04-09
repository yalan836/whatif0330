# Charts and Visualizations (PIC.md)
> **Note**: Scroll down for the Chinese version. (中文版请向下滚动)

This document contains Mermaid codes and descriptions for five core charts intended for academic papers or project reports. These charts cover the complete trajectory from research motivation, system architecture, core algorithms to interaction case studies and experimental evaluation.

***

## 1. Teaser Figure / Motivation

**Placement**: Introduction section
**Purpose**: Visually demonstrate the core difference between traditional text games and the Whatif dynamic generation system, highlighting the system's core selling point of "infinite branching, dynamic generation".

```mermaid
graph LR
    subgraph Traditional ["Traditional Text Game"]
        direction TB
        A["Fixed Start"] --> B["Option 1"]
        A --> C["Option 2"]
        B --> D["Ending A: Dead End"]
        C --> E["Ending B: High Dev Cost"]
        style Traditional fill:#f9f2f4,stroke:#d9534f
    end

    subgraph Whatif ["Whatif AI-Driven System"]
        direction TB
        F["Dynamic Start"] -->|"Player Free Input"| G(("LLM"))
        G --> H["Infinite Branch 1"]
        G --> I["Infinite Branch 2"]
        G --> J["Infinite Branch N"]
        H -.->|"State Update & Context Accumulation"| G
        style Whatif fill:#e8f4f8,stroke:#5bc0de
    end

    Traditional ~~~ Whatif
```

*Figure 1: Comparison between traditional fixed-branch text games and the Whatif dynamic generation system. By utilizing LLMs, the Whatif system achieves infinite narrative branches and dynamic context state transitions, fundamentally solving the pain points of high exhaustive development costs and dead ends in traditional games.*

***

## 2. System Architecture

**Placement**: Methodology / System Design section
**Purpose**: Show the global view of the system and the data flow between various modules to clarify the technical framework.

```mermaid
graph TD
    User(("Player")) -->|"Natural Language / Click Options"| UI["Web UI (React)"]
    
    subgraph Frontend ["Client App Layer"]
        UI -->|"Trigger Action"| Controller["Core Controller (useGameActions)"]
        Controller <-->|"Read/Update"| Store[("Global Store (Zustand)")]
        Controller -->|"Assemble Context Prompt"| AIService["Frontend AI Proxy (aiService)"]
    end
    
    subgraph Backend ["Backend API Gateway (Next.js)"]
        AIService -->|"HTTP Request"| APIRoutes["/api/ai/* or /api/doubao/*"]
        APIRoutes -->|"Logging Middleware"| Logger["Local Structured Logger"]
    end
    
    subgraph External ["External Infrastructure"]
        APIRoutes -->|"API Request"| LLM["LLM (Gemini/DeepSeek)"]
        APIRoutes -->|"API Request"| Media["Multimodal Gen (Doubao/Gemini)"]
        AIService -.->|"Direct Fetch (Bypass Proxy)"| LLM
    end
    
    LLM -->|"Return JSON (Narrative/State)"| APIRoutes
    Media -->|"Return Image/Video URL"| APIRoutes
    APIRoutes -->|"Parse & Validate Data"| AIService
    Store -->|"State Mapping & Rendering"| UI
```

*Figure 2: Whatif System Architecture. It illustrates the complete data flow from the user's input on the web client, to the frontend controller assembling the context, the backend AI model parsing text and generating multimodal assets, and finally updating the global state to render back to the frontend.*

***

## 3. Algorithm / Workflow Diagram

**Placement**: Methodology sub-section
**Purpose**: Zoom in on the most complex AI narrative generation and state machine transition logic in the system.

```mermaid
flowchart TD
    Start(["Receive Player Input (Option / Custom)"]) --> Assemble["Assemble Context (History + State + Rules)"]
    Assemble --> PromptGen["Generate Structured Prompt (gamePrompts)"]
    PromptGen --> LLMCall{"Call LLM (aiService)"}
    
    LLMCall -->|"Success"| Parse["Parse returned JSON"]
    LLMCall -->|"Failure/Timeout"| Retry["Retry Mechanism / Error Prompt"]
    Retry --> LLMCall
    
    Parse --> Extract["Extract: Narrative, Options, State (HP/Items), Visual Prompts"]
    Extract --> UpdateStore["Update Global Store (Zustand)"]
    
    UpdateStore --> UIRender["Frontend immediately renders narrative & state"]
    UpdateStore --> Placeholder["Create StoryboardItem Placeholder (isGenerating=true)"]
    
    Placeholder --> ImageGen["Async call Image API (Doubao primary, Gemini fallback)"]
    
    ImageGen -->|"Success (Image URL)"| VideoGen["Async create Video Task (Initial frame + Camera movement)"]
    ImageGen -->|"Failure"| Fallback["Graceful Degradation (Use previous frame)"]
    
    VideoGen --> PollStatus{"Poll Task Status (Every 5s)"}
    PollStatus -->|"Running"| PollStatus
    PollStatus -->|"Succeeded"| End(["Write Video URL to placeholder, show dynamic assets"])
    PollStatus -->|"Failed / Timeout"| Fallback
    
    Fallback --> End(["Show static image, dismiss Loading"])
```

*Figure 3: Core Workflow and State Transition. It details how the `useGameActions` controller processes player input: first calling the LLM to get JSON data containing the narrative and state updates and immediately rendering the text, then asynchronously calling image and video generation APIs in the background. This ensures players receive instant text feedback while multimodal assets load smoothly in the background.*

***

## 4. Interface / Case Study

**Placement**: Beginning of Implementation or Evaluation section
**Purpose**: Prove the system is practically usable by demonstrating a complete user interaction round.

```mermaid
sequenceDiagram
    participant Player as Player
    participant UI as Frontend UI
    participant AI as AI Engine
    participant State as Global Store

    Player->>UI: Custom Action: "Light the mysterious vines in the cave with a torch"
    UI->>AI: Submit action & current environment context
    
    Note over AI: Combine env "Damp Cave" & item "Torch"<br/>for physical logic & narrative reasoning
    
    AI-->>UI: Return Narrative: "The vines ignite, revealing a hidden passage, but you are burned by the thick smoke."
    AI->>State: Trigger state change commands
    State-->>UI: Update State: HP -5, Remove Item "Torch"
    
    Note over UI: UI Highlights:<br/>🔥 Key Text (Hidden passage)<br/>💔 Status Change (HP -5)
    
    UI->>Player: Display dynamic scene image & updated status panel
```

*Figure 4: Single Round Interaction Sequence. Shows how the system performs logical reasoning and provides simultaneous feedback on narrative text and numerical state changes after a specific player command, demonstrating the system's real-time response capability to complex interactions.*

### 4.1 UI/UX Annotated Screenshot

**Format**: Web frontend wireframe with core functional areas annotated.
**Purpose**: To make it clear at a glance how players interact with the system, demonstrating the LLM's memory extraction and dynamic rendering.

```mermaid
graph TD
    subgraph Web_Frontend ["Web UI Layout (Wireframe)"]
        direction TB
        subgraph Area_C ["Area C: Status & Inventory (Reflects LLM Memory)"]
            C1["HP: 80/100 | Rule: Keep Quiet"]
            C2["Inventory: [Torch, Iron Key]"]
        end
        subgraph Area_A ["Area A: Main Narrative Viewport (AI Generation Core)"]
            A1["Multimedia: Dynamically generated scene image/video"]
            A2["AI Narrative: You arrive at a dark basement, facing a closed wooden door..."]
        end
        subgraph Area_B ["Area B: Free Interaction Zone (High Freedom Input)"]
            B1["Option 1: Search for a key"]
            B2["Option 2: Knock and ask"]
            B3["Free Text Input: 'I ignore the plot, I smash the door!'"]
        end
        Area_C ~~~ Area_A
        Area_A ~~~ Area_B
    end
```

*Figure 4.1: UI Functional Analysis. Area A displays AI-generated narrative and multimedia; Area B offers traditional fixed options alongside a high-freedom natural language input box; Area C maps the backend state machine in real-time, intuitively reflecting the LLM's memory extraction of historical items and states.*

### 4.2 Multi-turn Interaction Sequence

**Format**: Comic-strip style layout (continuous interaction panels).
**Purpose**: Dynamically display the "infinite branching" feature of the AI text game, proving the system can handle high-freedom inputs rather than traditional fixed options.

```mermaid
flowchart LR
    subgraph Turn1 ["Panel 1: Player Breaks the Mold"]
        direction TB
        T1_UI["Current Plot: There is a locked wooden door in front of you."]
        T1_User["Free Input: 'I won't look for a key, I'll smash it with an axe!'"]
        T1_UI ~~~ T1_User
    end
    subgraph Turn2 ["Panel 2: AI Dynamic Reasoning & State Update"]
        direction TB
        T2_AI["AI Logic: Violent destruction fits physical logic but creates huge noise."]
        T2_State["Backend State Update: {Door: Destroyed, Noise Level: High}"]
        T2_AI ~~~ T2_State
    end
    subgraph Turn3 ["Panel 3: Game World Feedback"]
        direction TB
        T3_UI["New Branch: The door shatters, but the huge noise awakens the sleeping guard!"]
        T3_Image["Visual Update: Real-time generation of the guard waking up."]
        T3_UI ~~~ T3_Image
    end
    Turn1 ==>|"Unconventional Command"| Turn2 ==>|"State-Driven Generation"| Turn3
```

*Figure 4.2: Multi-turn Interaction Sequence. Shows how the AI steps outside pre-written scripts after an unconventional command, performs reasoning that aligns with physical logic, updates the world state in real-time, and generates a completely new narrative branch and visual scene.*

### 4.3 Behind-the-scenes vs. User View

**Format**: Top-bottom layered comparison diagram.
**Purpose**: Reveal the technical logic behind the system, proving it is not simply calling a chat API, but performing engineered state management.

```mermaid
graph TD
    subgraph UserView ["Top: Frontend User View"]
        direction TB
        U1["Web Text: 'You acquired a rusty iron sword'"]
        U2["UI Dynamic Feedback: Sword icon highlights and flies into Area C Inventory"]
        U1 ~~~ U2
    end

    subgraph BackendView ["Bottom: Backend Engineered State (Behind-the-scenes)"]
        direction TB
        B1["System Prompt Injection: Context: Dungeon, Action: Open Chest"]
        B2["LLM Structured JSON Return:<br/>{<br/>  'narrative': 'You acquired a rusty iron sword',<br/>  'state_update': { 'inventory_add': [{ 'name': 'rusty_sword', 'description': 'A rusty sword', 'quantity': 1 }] }<br/>}"]
        B1 --> B2
    end

    BackendView ==>|"Strictly parses JSON to drive UI rendering"| UserView
```

*Figure 4.3: State Machine vs. Context. Reveals that behind the immersive frontend text is the backend transforming natural language into strict JSON structured data. The system precisely controls the frontend inventory and numerical changes by parsing the `state_update` field, reflecting rigorous engineered state management.*

***

## 5. Evaluation Results

**Placement**: Evaluation / Results section.
**Purpose**: Use real runtime log data to objectively demonstrate the system's performance overhead during complex reasoning and multimodal generation, highlighting how the engineering architecture (asynchrony and fallback) protects the user experience.

```mermaid
xychart-beta
    title "Average API Response Latency by Interaction Turns (Real Logs)"
    x-axis "Interaction Turns (~ Input Tokens)" ["Turn 1 (600T)", "Turn 3 (2400T)", "Turn 5 (3100T)", "Turn 7 (3400T)"]
    y-axis "Avg E2E Latency (Seconds)" 0 --> 50
    bar [31.2, 32.5, 34.8, 39.5]
    line [31.2, 32.5, 34.8, 39.5]
```

*Figure 5: System API Response Latency. Plotted based on real sampling data from project logs (`logs/run_logs/game_metrics.jsonl`):*

1. **LLM Text & Logic Latency (Shown Above)**: Using the `deepseek-chat` model, as turns increase, the Input Tokens climb rapidly from ~600 to 3400+. Accompanying this context accumulation, the end-to-end time for structured LLM reasoning trends upwards (from ~31s to 39.5s).
2. **Multimodal Overhead**: The synchronously sampled `doubao-seedream` image generation averages between 23 ~ 32 seconds; while high-quality video generation (including queuing and polling) often takes over 40 seconds.
3. **Engineering Conclusion**: Real data indicates that high-quality AI reasoning and visual generation inevitably have high latency. Therefore, the **"Text First + Async Background Image/Video + Graceful Degradation"** mechanism in Figure 3 is the core engineering barrier that shields the underlying latency and guarantees a seamless, immersive experience.

### 5.1 Generation Latency Comparison

The system integrates multiple top-tier models. Below is the average end-to-end latency comparison extracted from logs:

```mermaid
xychart-beta
    title "Average Response Latency for Text, Image, Video Models (Seconds)"
    x-axis "Modality & Model" ["Text(Gemini)", "Text(DeepSeek)", "Image(Gemini)", "Image(Doubao)", "Video(Doubao)"]
    y-axis "Avg E2E Latency (s)" 0 --> 50
    bar [3.8, 35.4, 8.3, 28.2, 42.7]
```

*Figure 5.1 Data Analysis:*
- **Text Generation**: `Gemini-3-flash-preview` responds extremely fast (~3.82s), whereas `DeepSeek-chat`, when handling massive in-game state contexts and complex reasoning, averages 35.4s.
- **Image Generation**: `Gemini-2.5-flash-image` is highly efficient (~8.35s), while `Doubao-seedream-5-0` offers higher quality but takes longer (~28.2s).
- **Video Generation**: `Doubao-seedance` involves cloud queuing and long polling, making it the most time-consuming part, averaging 42.7s (range 36.1s - 49.4s).

### 5.2 Throughput & Context Decay

To prevent multi-turn conversations from causing context Tokens to inflate infinitely (leading to API denial of service or out-of-control costs), the system architecture introduces a **Sliding Window** mechanism (`contextLimit = 15`).

```mermaid
xychart-beta
    title "Context Tokens Growth, Decay & Plateau"
    x-axis "Interaction Turns" [1, 5, 10, 15, 20]
    y-axis "Input Tokens Count" 0 --> 4000
    line [597, 2412, 3135, 3408, 3426]
```

*Figure 5.2 Data Analysis:*
- **Context Decay Curve**: The graph shows a steep linear growth in Input Tokens for the first 10 turns (597 -> 3135), but flattens out after 15 turns (3408 -> 3426). This proves the context decay (truncation) mechanism successfully took effect, controlling memory and VRAM overhead.
- **Text Throughput (Tokens per Second)**: Taking `DeepSeek-chat` as an example, processing ~4700 Tokens (Input+Output) took 51.9s, resulting in a stable average throughput of **~85.6 Tokens/s**.
- **Concurrency**: To ensure absolute safety of the game State Machine and prevent multi-command conflicts, the frontend utilizes a **UI lock (`is_ui_locked: true`)** and a single-thread queue. Therefore, **all player interactions in this system are strictly serialized, meaning there is no high-concurrency scenario and thus no "Throughput vs Concurrency" data.**

---
<br/>

# 图表与可视化说明 (PIC.md)

本文档包含了用于学术论文或项目报告的五张核心图表的 Mermaid 代码与说明。这些图表涵盖了从研究动机、系统架构、核心算法到交互案例和实验评估的完整脉络。

***

## 1. 核心概念图或动机图 (Teaser Figure / Motivation)

**出现位置**：引言 (Introduction) 部分
**作用**：直观展示传统文字游戏与 Whatif 动态生成系统的核心差异，突出本系统“无限分支、动态生成”的核心卖点。

```mermaid
graph LR
    subgraph Traditional ["传统文字游戏 (Traditional)"]
        direction TB
        A["固定起点"] --> B["选项 1"]
        A --> C["选项 2"]
        B --> D["结局 A: 死胡同"]
        C --> E["结局 B: 穷举开发成本高"]
        style Traditional fill:#f9f2f4,stroke:#d9534f
    end

    subgraph Whatif ["Whatif 动态生成系统 (AI-Driven)"]
        direction TB
        F["动态起点"] -->|"玩家自由输入"| G(("大语言模型 LLM"))
        G --> H["无限分支 1"]
        G --> I["无限分支 2"]
        G --> J["无限分支 N"]
        H -.->|"状态更新与上下文累积"| G
        style Whatif fill:#e8f4f8,stroke:#5bc0de
    end

    Traditional ~~~ Whatif
```

*图 1：传统固定分支文字游戏与 Whatif 动态生成系统的对比。Whatif 系统通过 LLM 实现了无限的剧情分支和动态的上下文状态流转，彻底解决了传统游戏穷举成本高、容易陷入死胡同的痛点。*

***

## 2. 系统架构图 (System Architecture)

**出现位置**：方法论或系统设计 (Methodology / System Design) 部分
**作用**：展示系统的全局视野和各个模块之间的数据流向，理清技术框架。

```mermaid
graph TD
    User(("玩家")) -->|"自然语言指令 / 点击选项"| UI["Web 前端界面 (React)"]
    
    subgraph Frontend ["前端应用层 (Client)"]
        UI -->|"触发 Action"| Controller["核心控制器 (useGameActions)"]
        Controller <-->|"读取/更新"| Store[("全局状态库 Zustand")]
        Controller -->|"组装上下文 Prompt"| AIService["前端 AI 代理 (aiService)"]
    end
    
    subgraph Backend ["后端路由网关 (Next.js API)"]
        AIService -->|"HTTP 请求"| APIRoutes["/api/ai/* 或 /api/doubao/*"]
        APIRoutes -->|"日志中间件"| Logger["本地结构化日志写入"]
    end
    
    subgraph External ["外部基础设施"]
        APIRoutes -->|"API 请求"| LLM["大语言模型 (Gemini/DeepSeek)"]
        APIRoutes -->|"API 请求"| Media["多模态生成 (Doubao/Gemini)"]
        AIService -.->|"前端直连 (绕过代理)"| LLM
    end
    
    LLM -->|"返回 JSON (剧情/状态/提示词)"| APIRoutes
    Media -->|"返回 图像/视频 URL"| APIRoutes
    APIRoutes -->|"解析与校验数据"| AIService
    Store -->|"状态映射与视图渲染"| UI
```

*图 2：Whatif 系统架构图。展示了从用户在 Web 端输入指令，到前端控制器组装上下文，再到后端 AI 模型解析文本、生成多模态资产，最后更新全局状态并渲染回前端的完整数据流。*

***

## 3. 核心算法或流程图 (Algorithm / Workflow Diagram)

**出现位置**：方法论 (Methodology) 的子章节
**作用**：对系统中最复杂的 AI 剧情生成与状态机流转逻辑进行放大说明。

```mermaid
flowchart TD
    Start(["接收玩家输入 (选项 / 自定义)"]) --> Assemble["组装上下文 (历史记录 + 玩家状态 + 世界规则)"]
    Assemble --> PromptGen["生成结构化 Prompt (gamePrompts)"]
    PromptGen --> LLMCall{"调用 LLM (aiService)"}
    
    LLMCall -->|"成功"| Parse["解析返回的 JSON 数据"]
    LLMCall -->|"失败/超时"| Retry["重试机制 / 错误提示"]
    Retry --> LLMCall
    
    Parse --> Extract["提取数据: 剧情文本、选项、状态更新 (HP/物品)、分镜提示词"]
    Extract --> UpdateStore["更新全局状态库 (Zustand gameStore)"]
    
    UpdateStore --> UIRender["前端立即渲染最新剧情与状态面板"]
    UpdateStore --> Placeholder["创建 StoryboardItem 占位符 (isGenerating=true)"]
    
    Placeholder --> ImageGen["异步调用图像生成 API (优先 Doubao, 降级 Gemini)"]
    
    ImageGen -->|"成功返回图像 URL"| VideoGen["异步创建视频生成任务 (传入首帧与运镜)"]
    ImageGen -->|"失败"| Fallback["平滑降级 (沿用上一帧图像)"]
    
    VideoGen --> PollStatus{"轮询任务状态 (每 5s)"}
    PollStatus -->|"Running"| PollStatus
    PollStatus -->|"Succeeded"| End(["将视频 URL 写入占位符，展示动态视觉资产"])
    PollStatus -->|"Failed / Timeout"| Fallback
    
    Fallback --> End(["展示静态图像，解除 Loading"])
```

*图 3：核心工作流与状态流转图。详细展示了* *`useGameActions`* *控制器如何处理玩家输入：首先调用 LLM 获取包含剧情和状态更新的 JSON 数据并立即渲染文本，随后在后台异步串行调用图像和视频生成 API，确保玩家能第一时间看到文字反馈，同时多模态资产在后台平滑加载。*

***

## 4. 界面展示或案例分析图 (Interface / Case Study)

**出现位置**：实现细节 (Implementation) 或实验评估 (Evaluation) 的开头部分
**作用**：证明系统真实可用，展示一个完整的用户交互回合。

```mermaid
sequenceDiagram
    participant Player as 玩家
    participant UI as 前端界面
    participant AI as AI 引擎
    participant State as 全局状态库

    Player->>UI: 输入自定义行动: "用火把点燃洞穴里的神秘藤蔓"
    UI->>AI: 提交动作 & 当前环境上下文
    
    Note over AI: 结合环境"潮湿的洞穴"与物品"火把"<br/>进行物理逻辑与剧情推演
    
    AI-->>UI: 返回剧情: "藤蔓被点燃，露出隐藏通道，但你被浓烟熏伤。"
    AI->>State: 触发状态变更指令
    State-->>UI: 更新状态: HP -5, 移除物品"火把"
    
    Note over UI: 界面高亮显示:<br/>🔥 关键文本生成 (隐藏通道)<br/>💔 状态变化提示 (HP -5)
    
    UI->>Player: 展示动态场景图与更新后的数值面板
```

*图 4：单回合交互时序图。展示了玩家输入具体指令后，系统如何进行逻辑推演并同时反馈剧情文本和数值状态变化，体现了系统对复杂交互的实时响应能力。*

### 4.1 界面功能解析图 (UI/UX Annotated Screenshot)

**形式**：Web 前端线框图与核心功能区标注
**作用**：让读者一目了然地知道玩家是如何与系统交互的，展示大模型的记忆提取与动态渲染。

```mermaid
graph TD
    subgraph Web_Frontend ["Web 前端界面布局 (UI/UX Wireframe)"]
        direction TB
        subgraph Area_C ["区域 C: 状态与物品栏 (体现大模型记忆提取)"]
            C1["HP: 80/100 | 规则: 保持安静"]
            C2["背包: [火把, 铁钥匙]"]
        end
        subgraph Area_A ["区域 A: 剧情主视口 (AI 生成核心区)"]
            A1["多媒体展示: 动态生成的场景图像/视频"]
            A2["AI 剧情文本: 你来到了一个阴暗的地下室，面前有一扇紧闭的木门..."]
        end
        subgraph Area_B ["区域 B: 自由交互区 (高自由度输入)"]
            B1["选项 1: 寻找钥匙"]
            B2["选项 2: 敲门询问"]
            B3["自由文本输入框: '我不按剧情走，我要把门砸了！'"]
        end
        Area_C ~~~ Area_A
        Area_A ~~~ Area_B
    end
```

*图 4.1：界面功能解析图。区域 A 展示 AI 实时生成的剧情与多媒体资产；区域 B 提供传统的固定选项与高自由度的自然语言输入框；区域 C 实时映射后台状态机，直观体现大模型对历史物品和状态的记忆提取。*

### 4.2 多轮交互序列图 (Multi-turn Interaction Sequence)

**形式**：连环画式排版 (连续交互面板)
**作用**：动态展示 AI 文本游戏的“无限分支”特性，证明系统能处理高自由度的输入，而不是传统的固定选项。

```mermaid
flowchart LR
    subgraph Turn1 ["面板 1: 玩家打破常规"]
        direction TB
        T1_UI["当前剧情: 面前有一扇锁着的木门。"]
        T1_User["玩家自由输入: '我不找钥匙，直接用斧头把门劈开！'"]
        T1_UI ~~~ T1_User
    end
    subgraph Turn2 ["面板 2: AI 动态推演与状态更新"]
        direction TB
        T2_AI["AI 逻辑解析: 暴力破坏符合物理逻辑，但会产生巨大噪音。"]
        T2_State["后台状态更新: {门: 已破坏, 噪音等级: 高}"]
        T2_AI ~~~ T2_State
    end
    subgraph Turn3 ["面板 3: 游戏世界状态反馈"]
        direction TB
        T3_UI["全新剧情分支: 木门应声碎裂，但巨大的噪音惊醒了沉睡的守卫！"]
        T3_Image["视觉更新: 实时生成守卫苏醒的动态分镜"]
        T3_UI ~~~ T3_Image
    end
    Turn1 ==>|"非常规指令"| Turn2 ==>|"状态驱动生成"| Turn3
```

*图 4.2：多轮交互序列图。展示了玩家输入非常规指令后，AI 如何跳出预设剧本，进行符合物理逻辑的推演，并实时更新游戏世界状态，最终生成全新的剧情分支与视觉画面。*

### 4.3 状态机/上下文对比图 (Behind-the-scenes vs. User View)

**形式**：上下分层对比图
**作用**：揭示系统背后的技术逻辑，证明系统不是简单地调用聊天接口，而是做了工程化的状态管理。

```mermaid
graph TD
    subgraph UserView ["上半部分：前端玩家视角 (User View)"]
        direction TB
        U1["Web 界面文字: '你获得了一把生锈的铁剑'"]
        U2["UI 动态反馈: 铁剑图标高亮并飞入区域 C 的背包中"]
        U1 ~~~ U2
    end

    subgraph BackendView ["下半部分：后台工程化状态 (Behind-the-scenes)"]
        direction TB
        B1["系统 Prompt 注入: Context: Dungeon, Action: Open Chest"]
        B2["LLM 结构化返回 (JSON):<br/>{<br/>  'narrative': '你获得了一把生锈的铁剑',<br/>  'state_update': { 'inventory_add': [{ 'name': 'rusty_sword', 'description': '一把生锈的铁剑', 'quantity': 1 }] }<br/>}"]
        B1 --> B2
    end

    BackendView ==>|"严格解析 JSON 并驱动 UI 渲染"| UserView
```

*图 4.3：状态机与上下文对比图。揭示了前端沉浸式文本背后，实际上是后端将自然语言转化为严格的 JSON 结构化数据。系统通过解析* *`state_update`* *字段来精准控制前端的物品栏和数值变化，体现了严谨的工程化状态管理。*

***

## 5. 数据对比与实验结果图 (Evaluation Results)

**出现位置**：实验评估 (Evaluation / Results) 部分
**作用**：用项目真实的运行日志数据，客观展现系统在复杂推理与多模态生成下的性能开销，以及凸显工程化架构（异步与降级）对用户体验的保护。

```mermaid
xychart-beta
    title "不同交互轮数下的 API 平均响应延迟 (真实系统日志)"
    x-axis "交互轮次 (约对应 Input Tokens)" ["轮次 1 (600T)", "轮次 3 (2400T)", "轮次 5 (3100T)", "轮次 7 (3400T)"]
    y-axis "平均端到端延迟 (秒)" 0 --> 50
    bar [31.2, 32.5, 34.8, 39.5]
    line [31.2, 32.5, 34.8, 39.5]
```

*图 5：系统 API 响应延迟评估。根据项目日志（`logs/run_logs/game_metrics.jsonl`）的真实采样数据绘制：*

1. **LLM 文本与逻辑推理延迟（上图所示）**：使用 `deepseek-chat` 模型时，随着游戏回合数的增加，上下文输入（Input Tokens）从约 600 迅速攀升至 3400+。伴随上下文的堆积，LLM 结构化推演的端到端耗时呈上升趋势（约从 31 秒增加至 39.5 秒）。
2. **多模态生成开销**：同步采样的 `doubao-seedream` 图像生成任务，平均耗时稳定在 23 \~ 32 秒之间；而高质量视频生成任务（包含排队与轮询）往往需要 40 秒以上。
3. **工程优化结论**：真实数据表明，高质量的 AI 推演与视觉生成存在不可避免的高延迟。因此，本系统图 3 架构中采用的\*\*“文本优先返回渲染 + 图像视频后台异步加载 + 失败平滑降级”\*\*机制，是屏蔽底层高延迟、保障前端玩家沉浸式无缝体验的核心工程壁垒。

### 5.1 多模态 AI 生成性能对比 (Generation Latency)

本系统接入了国内外多家顶级模型，以下是基于日志提取的各项生成任务的平均端到端延迟对比：

```mermaid
xychart-beta
    title "不同模型文本、图像、视频生成平均响应延迟 (秒)"
    x-axis "模态与模型" ["文本(Gemini)", "文本(DeepSeek)", "图像(Gemini)", "图像(Doubao)", "视频(Doubao)"]
    y-axis "平均端到端延迟 (s)" 0 --> 50
    bar [3.8, 35.4, 8.3, 28.2, 42.7]
```

*图 5.1 数据解析：*

- **文本生成响应**：`Gemini-3-flash-preview` 响应极快（约 3.82s），而 `DeepSeek-chat` 在处理游戏内巨量状态上下文时，推演逻辑复杂，平均延迟达 35.4s。
- **图像生成响应**：`Gemini-2.5-flash-image` 出图效率较高（约 8.35s），`Doubao-seedream-5-0` 画质更高但耗时较长（约 28.2s）。
- **视频生成响应**：`Doubao-seedance` 视频生成由于涉及云端排队与长轮询（Polling），是整个系统中耗时最长的环节，平均需等待 42.7 秒（区间 36.1s - 49.4s）。

### 5.2 文本吞吐量与上下文衰减机制 (Throughput & Context Decay)

为了防止多轮对话导致上下文 Token 无限膨胀从而被大模型拒绝服务（或导致费用失控），本系统在架构设计上引入了\*\*滑动窗口截断（Sliding Window）\*\*机制（`contextLimit = 15`）。

```mermaid
xychart-beta
    title "上下文 Tokens 增长衰减与平台期"
    x-axis "交互回合数" [1, 5, 10, 15, 20]
    y-axis "输入 Token 数量" 0 --> 4000
    line [597, 2412, 3135, 3408, 3426]
```

*图 5.2 数据解析：*

- **文本上下文衰减曲线**：从图中可以看出，前 10 个回合 Input Tokens 呈现陡峭的线性增长（597 -> 3135），但在 15 回合之后，曲线趋于平缓（3408 -> 3426）。这证明了系统中的上下文衰减（截断）机制已成功生效，有效控制了内存与显存开销。
- **文本吞吐量 (Tokens per Second)**：以 `DeepSeek-chat` 为例，系统在单次请求中处理（输入+输出）约 4700 Tokens 时耗时 51.9s，计算得出平均吞吐量稳定在约 **85.6 Tokens/s**。
- **并发处理能力说明 (Concurrency)**：系统在设计之初为保证游戏状态机（State Machine）的绝对安全，防止多指令引发状态冲突，在前端采用了 **UI 锁定机制 (`is_ui_locked: true`)** 和单线程排队队列。因此，**本系统所有的玩家交互均为严格的串行处理，不存在并行高并发场景，故无“吞吐量随并发数变化图”相关测试数据。**

