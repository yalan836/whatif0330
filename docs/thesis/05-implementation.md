# 05 Implementation

## 5.1 Implementation Details
本章聚焦“设计如何落地为可运行系统”。本研究的实现对象并非停留在概念验证层，而是已经形成了可运行原型并经过多轮联调、问题修复与回归复测的系统版本。实现流程从模型配置开始：用户在配置界面填写文本、图像、视频模型参数后，前端首先进行基础校验并写入运行时配置，再进入交互主循环。每一轮交互中，控制层先接收玩家输入并触发文本链路，优先获取叙事文本与结构化状态更新，以确保用户在高时延场景下仍能快速看到可读反馈；随后系统异步触发图像与视频链路，分别生成当轮场景与镜头资产，并在后台完成轮询与回填。该实现策略将“首响应速度”与“多模态完整性”解耦，优先保证叙事反馈连续，再逐步补全多模态资产，避免视频任务阻塞主交互。

![Figure 5-2 Configuration Entry Interface](images_en/setup-api-config+en.png)
*Figure 5-2. Configuration entry interface for text, image, and video model setup before runtime validation.*

在状态与数据落地方面，系统将每轮输入、模型输出、状态变化、失败分支和恢复路径写入统一日志口径，并通过 trace/request 字段串联前后端事件，支撑回放分析与实验复核。动态记忆流机制在实现层通过“事件写入—候选检索—上下文回注”闭环接入文本推理链路，使系统在长回合下不依赖全量历史拼接，而是优先保留近期关键事件并召回高相关历史记忆，从而缓解上下文膨胀与叙事漂移。整个实现流水线如 Figure 5-1 所示，它对应的是从运行配置、交互主循环到日志与可观测性的最小实现闭环，而非所有异常分支的全量展开。

```mermaid
flowchart TD
    A["Model Config Input"] --> B["Frontend Validation & Runtime Setup"]
    
    subgraph Sync_Loop ["Sync Interaction Loop (Low Latency)"]
        B --> C["Player Action Submission"]
        C --> I1["Event Write<br>(Player Input)"]
        I1 --> J["Heuristic Retrieval & Context Injection"]
        J --> D["Text Generation & Structured State Update"]
        D --> E["Immediate Narrative Render"]
        D --> I2["Event Write<br>(Model Output & State)"]
    end
    
    subgraph Async_Pipeline ["Async Multimodal Pipeline (High Fidelity)"]
        D -- "Triggers Async" --> F["Async Image Generation"]
        F --> G["Async Video Task + Polling"]
        G --> H["Storyboard / Review Asset Update"]
    end
    
    subgraph Observability ["Observability & Audit"]
        K["Trace & Request Logging<br>(Logger.logInteraction)"]
    end
    
    D -.->|Log| K
    F -.->|Log| K
    G -.->|Log| K
```
*Figure 5-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.*

实现完成后的回顾旅程界面则承接了前述异步多模态链路的最终产物：系统在结局后汇总分镜、图像与拼接后的视频结果，使用户能够对整段互动过程进行回放与复查。该界面既是产品交付结果，也是验证“多模态资产确已完成回填”的直接证据。实际回顾页如 Figure 5-3 所示。

![Figure 5-3 Review Journey Interface](images_en/review-journey+en.png)
*Figure 5-3. Review journey interface showing storyboard accumulation and stitched multimodal assets.*

如果进一步放大到单回合实现层，可以看到系统不是简单地“发请求—等结果”，而是围绕玩家输入、状态更新与界面反馈构成一条短闭环。单回合时序如 Figure 5-4 所示。

```mermaid
sequenceDiagram
    participant Player as Player
    participant UI as Frontend UI
    participant AI as AI Engine
    participant State as Global State Store

    Player->>UI: Enter custom action: "Use a torch to ignite the mysterious vines in the cave"
    UI->>AI: Submit action & current environment context
    
    Note over AI: Combine environment "damp cave" and item "torch"<br>to infer physical logic and narrative progression
    
    AI-->>UI: Return narrative: "The vines ignite, revealing a hidden passage, but the thick smoke injures you."
    AI->>State: Emit state update command
    State-->>UI: Update state: HP -5, remove item "torch"
    
    Note over UI: Highlight on UI:<br>key generated text and state changes
    
    UI->>Player: Display dynamic scene visuals and updated status panels
```
*Figure 5-4. Single-turn interaction sequence from player action to state update and UI feedback.*

在更细的工程解释层面，系统还需要把“用户看到的自然语言结果”稳定映射回可验证的结构化状态。也就是说，界面上看到的一句剧情文本，背后对应的是 Prompt 上下文、JSON 结构与状态字段更新，而不是不可追踪的聊天输出。该对应关系如 Figure 5-5 所示。

```mermaid
graph TD
    subgraph UserView ["Top Section: Player-Facing Frontend View"]
        direction TB
        U1["Web UI Text: 'You obtained a rusty iron sword'"]
        U2["UI Dynamic Feedback: Rusty sword icon highlights and flies into Area C inventory"]
        U1 ~~~ U2
    end

    subgraph BackendView ["Bottom Section: Backend Engineering State (Behind the Scenes)"]
        direction TB
        B1["System Prompt Injection: Context: Dungeon, Action: Open Chest"]
        B2["LLM Structured Output (JSON):<br>{<br>  'narrative': 'You obtained a rusty iron sword',<br>  'state_update': { 'inventory_add': [{ 'name': 'rusty_sword', 'description': 'A rusty iron sword', 'quantity': 1 }] }<br>}"]
        B1 --> B2
    end

    BackendView ==>|"Strict JSON parsing drives UI rendering"| UserView
```
*Figure 5-5. Mapping between player-facing narrative output and backend structured state updates.*

## 5.2 Development Environment and Tools
实现环境采用统一的 JavaScript/TypeScript 工具链，以降低跨层集成复杂度。运行时以 Node.js 驱动，前后端统一在 Next.js App Router 架构下组织，状态管理与业务编排由前端控制层和集中状态容器共同完成；外部模型调用通过服务封装与路由代理分层处理，以保证鉴权边界清晰和失败路径可控。为保证复现一致性，开发与验证均在同一项目代码基线下进行，并通过结构化日志验证每次修复是否产生预期行为变化。

| Table 5-1 Development Environment and Toolchain | 版本/说明 |
|---|---|
| Operating System | Windows (项目开发机环境) |
| Runtime | Node.js（与 Next.js 兼容版本） |
| Framework | Next.js 15.x（App Router） |
| Language | TypeScript |
| State & Interaction Control | 前端集中状态容器 + `useGameActions` 控制层 |
| API Integration | Route Handlers（文本/图像/视频/日志端点） |
| Logging & Observability | 结构化日志（trace/request/session 追踪字段） |
| Build/Package Tooling | npm + Next.js 默认构建链 |

表 5-1 的作用是定义“可复现最小环境集”。后续测试与评估章节的实验结论均建立在该环境与工具口径上，以避免因版本漂移造成结果偏差。
选择统一的 JavaScript/TypeScript 工具链，不仅出于工程便利，也服务于阶段性原型的快速迭代：前后端协同成本更低，日志字段与路由层语义更容易保持一致，从而能更快完成“实现—调试—验证—修复”的闭环。

## 5.3 Challenges Encountered and Applied Solutions
实现过程中出现的问题并非集中于单一模型效果，而是集中于“系统协同”与“状态一致性”。这些问题簇并不是一次性暴露的，而是在原型联调、真实用户试玩和回归测试中逐步显现出来，因此本章的实现收益也不仅是功能完成，更是系统成熟度的持续提升。

### 5.3.1 日志链路异常（Failed to fetch）
问题现象：在真实交互阶段，前端多次出现 `Failed to fetch`，触发点位于日志上报流程，导致控制台出现异常噪声并干扰问题定位。  
根因分析：根据修复日志与链路排查，日志上报在浏览器环境下存在 `sendBeacon` 与回退请求路径兜底不足的问题；同时在历史阶段还出现过请求重叠，放大了连接不稳定时的失败概率。  
解决方案：将日志上报改为“静默失败不阻塞主流程”，强化 `sendBeacon/fetch` 兜底路径并收敛异常冒泡范围，确保日志系统故障不影响主交互链路。  
验证结果：修复后，游戏核心流程不再因日志上报失败而中断，链路稳定性与可观测性恢复到可持续运行状态。更重要的是，日志链路得以继续作为后续实验复核、异常回放和问题簇分析的证据基础。

### 5.3.2 章节与轮次边界停滞
问题现象：当用户设置单章节游玩时，交互进行到第 5 轮后章节与轮次显示停滞，且流程未按预期暂停。  
根因分析：章节边界计算与显示映射在临界轮次存在不一致，导致状态机进入错误分支。  
解决方案：重写回合完成条件与章节上界保护逻辑，并统一显示层与内部计数口径。  
验证结果：修复后，章节与轮次在边界回合能够正确递增或终止，系统在边界条件下的状态行为恢复为可预测的一致口径。

### 5.3.3 视频首帧与分镜错位
问题现象：早期实现中，视频生成在多轮后仍复用开局或错误轮次图片，出现“前几段沿用 ch0、后续跳段”的现象。  
根因分析：当轮图像引用与分镜索引在异步链路中错位。  
解决方案：将“当轮图像 URL”显式绑定到视频请求载荷，并校正分镜章节/步序映射。  
验证结果：修复后，视频生成首帧与当轮剧情保持一致，分镜序列不再跳段，多模态输出与当前回合状态恢复一致。

### 5.3.4 前端渲染容错与白屏治理
问题现象：在部分异常回合中，前端出现白屏或渲染崩溃，常见触发条件包括 AI 返回不完整 JSON、BBCode 渲染输入为空、地图节点缺失坐标字段。  
根因分析：渲染层对异常输入容错不足，关键字段（如 `x/y`）缺失时直接参与渲染，导致组件异常传播至主视图。  
解决方案：为关键解析与渲染路径补充容错：在 JSON 解析链路增加保护，在 BBCode 渲染前增加空值防护，在地图节点更新时为缺失坐标提供默认回退。  
验证结果：在模拟坏数据与缺失字段场景下，界面可继续渲染且不中断主流程；错误可被日志捕获并用于后续定位，前端在异常输入下的行为恢复为可控的一致状态。

### 5.3.5 Prompt 膨胀与请求竞态协同治理
问题现象：长轮次交互中响应时延明显升高，且历史阶段出现过请求重叠，导致连接不稳定与失败放大。  
根因分析：System Prompt 重复或历史消息累积导致 token 膨胀，同时前后端重试策略叠加与并发触发使请求时序失衡。  
解决方案：收紧上下文与重试策略：控制 system 消息数量、限制历史裁剪窗口、避免自动重试叠加，并通过交互锁保证回合串行执行。这一过程也意味着实现阶段开始把提示策略与交互时序控制从经验性修补，逐步沉淀为可复用的系统规则。  
验证结果：请求重叠风险显著下降，长轮次延迟增长趋势得到抑制；该项在部分修复记录中为已观测改善，部分为预期验证指标。

### 5.3.6 图像敏感词拦截与安全词替换机制
问题现象：图像生成阶段频繁出现 `400` 拒绝，错误与敏感内容检测相关，导致图像链路稳定性下降。  
根因分析：剧情提示词中包含高风险词汇，触发图像模型内容安全过滤策略。  
解决方案：在提示词生成规则中加入敏感词替换与安全表达约束，统一使用低风险同义描述以避免命中过滤阈值。  
验证结果：相关场景下图像生成成功率提升，敏感词导致的直接拒绝显著减少（该结论来自已记录修复验证）。这说明多模态实现不仅是能力接入问题，也涉及与模型供应方安全策略的工程适配。

### 5.3.7 连接测试可诊断性改造
问题现象：早期连接测试在失败时仅返回不透明错误文本，难以区分是文本模型、图像模型还是代理层异常。  
根因分析：测试入口对错误对象的结构化处理不足，错误信息被弱化为不可操作的字符串。  
解决方案：拆分并细化测试通道，改造错误输出格式，明确区分 LLM 与图像链路，并在日志中保留可追踪字段。  
验证结果：连接测试结果可直接用于定位失败源，排障路径从“猜测型”转为“证据型”；部分细节在后续迭代中持续完善。连接测试由此不再只是“能否连通”的检查入口，而成为配置与链路诊断的前置工具。

### 5.3.8 模型配置鲁棒性修复（Key/Model/Size/Timeout）
问题现象：部署与联调阶段出现多类配置性故障，包括 API Key 格式错误、模型与端点不匹配、图像尺寸不符合服务约束、超时参数过短。  
根因分析：配置输入缺少前置校验与默认约束，且不同模型供应商的参数规则存在差异。  
解决方案：增加配置防护与约束策略：对 Key 格式进行清洗与校验、强化模型/端点一致性检查、设置合规图像尺寸下限、扩展超时窗口并统一提示错误原因。  
验证结果：配置类失败在测试阶段前移暴露，运行时因参数不合法导致的中断显著减少；该类结果以连接测试与日志回放为主要依据。配置前置校验使系统从“依赖人工经验配置”转向“具备基本自检能力的可运行原型”。

上述问题簇共同说明，Implementation 阶段的核心收益在于把“可运行”升级为“可验证、可恢复、可追踪”。与此同时，阶段性修复经验也逐步沉淀为可复用的配置约束、日志口径与交互控制规则。这也为后续 Testing 与 Results 章节提供了可量化、可回放的证据基础。

## 完成状态
- [x] 实现步骤可追溯
- [x] 环境与工具版本明确
- [x] 挑战与解决方案成对说明
