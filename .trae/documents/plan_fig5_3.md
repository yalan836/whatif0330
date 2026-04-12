# Figure 5-3 修改计划

## 1. 摘要 (Summary)
本次任务旨在核对论文中的 `Figure 5-3. Dynamic memory flow retrieval with recency, relevance, and importance weighting.` 是否存在编纂（Fabrication）情况，并将其调整为最能详细完美体现真实代码逻辑的、符合计算机顶刊论文图片标准的设计图。

## 2. 当前状态分析 (Current State Analysis)
在文件 `docs/thesis/05-technical-design.md` 中，Figure 5-3 目前是一个 Mermaid 流程图，存在以下明显的**编纂（与代码不符）**情况：
- **错误的分流逻辑**：原图显示系统先从候选池中分别筛选出“最近的 15 条”和“语义最相关的 5 条”，然后再对这两部分进行“重要性打分”和“启发式融合”。
- **真实代码逻辑 (`app/api/ai/text/route.ts`)**：
  1. 系统首先将所有历史记录进行“切分（Partitioning）”。
  2. 最近的 15 条消息（`safeContextLimit`）直接被作为“Recent Context”保留，**不参与**后续的打分环节。
  3. 剩下的历史消息（`candidateHistorical`）才会进入打分环节，其启发式打分公式为 `relevance * 0.6 + recency * 0.25 + roleWeight * 0.15`。
  4. 根据打分结果，筛选出 Top 5 的消息（`safeRagLimit`）。
  5. 对这 Top 5 的消息进行按时间排序（`Chronological Sort`）。
  6. 最后将排序后的 Top 5 历史消息与那 Top 15 的最近消息合并注入 LLM 的上下文（Context Injection）。

## 3. 提议的修改 (Proposed Changes)
修改目标文件：`docs/thesis/05-technical-design.md`
**修改操作：**
替换 `Figure 5-3` 的 Mermaid 绘图代码。使用更加严谨的学术术语（如 `Context Partitioning`, `Chronological Sort`），明确展示出 `Recent Context` 绕过打分机制的直通路径（Bypass flow），以及针对 `Historical Candidates` 的启发式打分、Top-K 过滤和时间重排过程。

**新的 Mermaid 代码结构如下：**
```mermaid
flowchart TD
    A["Player Input (round t)"] --> B["Memory Stream Update<br/>(memory_stream_db)"]
    B --> C["Context Partitioning"]
    
    C -->|slice(-15)| D["Recent Context<br/>(Top 15 latest events)"]
    C -->|remaining| E["Historical Candidates"]
    
    E --> F["Heuristic Scoring<br/>(relevance + recency + role weight)"]
    F --> G["Top-K Filter<br/>(Top 5 scored events)"]
    
    G --> G1["Chronological Sort"]
    
    D --> H["Context Injection<br/>(LLM prompt assembly)"]
    G1 --> H
    
    H --> I["Text Generation + State Update"]
    I --> J["Image / Video Async Pipeline"]
    I --> K["Trace Logging & Audit"]
```

## 4. 假设与决策 (Assumptions & Decisions)
- **严格遵循真实数据**：遵守项目记忆（01KMMNZRBD7V8ZCMYPTMDTD8DG），确保论文图像严格对应 `app/api/ai/text/route.ts` 的实现逻辑。
- **符合顶刊标准**：遵守项目记忆（01KMFEGYQYDR6W0HGYXND0799T），对原图的标签（Labels）进行了学术化包装（例如将简单的 `Importance Scoring` 更正为具体到代码实现的 `role weight`）。
- **用户确认**：该重新设计的 Mermaid 结构已经通过 AskUserQuestion 获得用户的“同意修改”确认。

## 5. 验证步骤 (Verification steps)
- [ ] 检查 `docs/thesis/05-technical-design.md` 文件，确保替换后的 Mermaid 图能在 Markdown 预览器中正常渲染，无语法错误。
- [ ] 确认正文中关于该图的文字描述（如 Figure 5-3 标题）是否需要随之微调，以保证图文一致。
