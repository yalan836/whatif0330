# Figure 6-1 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中的 `Figure 6-1. Implementation pipeline from configuration, interaction loop, and async multimodal completion to observability.` 是否存在编纂（Fabrication）情况，并将其调整为准确反映真实代码逻辑、且符合计算机顶刊论文标准的设计图。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/06-implementation.md` 中，Figure 6-1 目前是一个 Mermaid 流程图，存在以下明显的**编纂（与代码不符）与表达缺陷**情况：
1. **时序逻辑编纂**：原图将“记忆流写入 (Memory Stream Write)”与“启发式检索及注入 (Heuristic Retrieval + Context Injection)”放置在“文本生成”之后（`D --> I`, `I --> J`）。但在真实的 `app/api/ai/text/route.ts` 和 `useGameActions.ts` 逻辑中，用户的行为必须**先**被追加到历史记忆中，并进行检索注入，然后才能交由 LLM 进行文本生成。
2. **日志链路遗漏（编纂）**：原图显示只有文本生成（`D`）和视频生成（`G`）指向了日志节点（`K`）。而实际在 `src/services/aiService.ts` 的 `generateImage` 和 `generateVideo` 方法中，均显式调用了 `Logger.logInteraction`，因此图像生成节点也必须有可观测性连线。
3. **架构层级感缺失**：正文强调了“首响应速度”与“多模态完整性”的**解耦（同步 vs 异步）**，但目前的扁平流图无法体现这一工程设计上的精妙之处。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/06-implementation.md`
**修改操作：**
替换 `Figure 6-1` 的 Mermaid 绘图代码。引入 `subgraph` 将流程从视觉上划分为三大模块：**Sync Interaction Loop（同步交互循环）**、**Async Multimodal Pipeline（异步多模态管线）**、以及贯穿始终的 **Observability（可观测性）**。
同时，严格按照真实代码逻辑修正数据流向（特别是 RAG 的检索前置流程以及全面覆盖的日志上报）。

**新的 Mermaid 代码结构如下：**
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

## 4. 假设与决策 (Assumptions & Decisions)
- **拒绝编纂，遵循代码**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），修正 Retrieval 和 Text Generation 的先后顺序，并补全 Image 生成的 Logging 链路。
- **计算机顶刊标准设计**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），通过 `subgraph` 将架构切分为低延迟同步回路与高保真异步管线，提升图表的专业性与信息密度，完美契合正文段落的论述。
- **用户确认**：以上重构方案已通过 AskUserQuestion 获取用户的明确同意。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/06-implementation.md` 文件，确保新的 Mermaid 图无语法错误，能在 Markdown 预览器中正常渲染，且边标签（Edge labels）语法兼容性良好。
- [ ] 确保 `docs/thesis/01-front-matter.md` 中 Figure 6-1 的标题与修改后的内容保持一致，无需额外变动。
