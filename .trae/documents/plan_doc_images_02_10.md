# 02–10 章节图片安放计划（源自 ARCHITECTURE / PRD / README / PIC）

## 1. 摘要 (Summary)
本次任务的目标是：系统梳理 [ARCHITECTURE.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/ARCHITECTURE.md)、[PRD.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PRD.md)、[README.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/README.md)、[PIC.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PIC.md) 中涉及的图片与图稿，并将其从论文第 02 章开始到第 10 章之间，安放到最自然、最符合章节语义的位置。

本轮范围包括两类素材：
- 现有截图/图片资产：`docs/images/setup-api-config.png`、`docs/images/game-main-ui.png`、`docs/images/review-journey.png`、`docs/images/log-structure-sample.png`、`docs/thesis/images/fig-4-1-user-decision-dwell-time.svg`。
- [PIC.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PIC.md) 中的 Mermaid 图稿。

用户已明确要求：
- **重复项逐项确认**，不能由执行者自行跳过或隐式合并；
- **07/08 章以结果图为主**；
- **09/10 章只放自然匹配的图，不强行补图**；
- **PIC.md 图稿优先补空缺，不替换已经较完整的现有图**。

## 2. 当前状态分析 (Current State Analysis)
### 2.1 四个源文档中的图片现状
1. [README.md:L88-L97](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/README.md#L88-L97) 与 [README.md:L227-L236](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/README.md#L227-L236) 分别在英文/中文部分重复引用 4 张截图。
2. [PRD.md:L76-L85](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PRD.md#L76-L85) 与 [PRD.md:L164-L173](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PRD.md#L164-L173) 同样重复引用这 4 张截图。
3. [ARCHITECTURE.md:L303-L313](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/ARCHITECTURE.md#L303-L313) 与 [ARCHITECTURE.md:L618-L629](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/ARCHITECTURE.md#L618-L629) 也重复引用这 4 张截图。
4. [PIC.md:L293-L569](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/PIC.md#L293-L569) 提供了成套的理论图、架构图、流程图、界面对比图与评估图草稿，可作为论文 02–08 章的候选图源。

### 2.2 论文 02–10 当前安放状态
1. [02-introduction.md:L52-L56](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md#L52-L56) 当前使用 `setup-api-config.png`，与用户刚确认的目标位置（第 06 章）冲突，需要迁移/替换。
2. [04-research-methodology.md:L10-L14](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/04-research-methodology.md#L10-L14) 已稳定使用 `fig-4-1-user-decision-dwell-time.svg`，本轮无需改动。
3. [05-technical-design.md:L3-L12](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/05-technical-design.md#L3-L12) 当前使用 `game-main-ui.png` 与 `review-journey.png`，其中 `review-journey.png` 与用户刚确认的目标位置（第 06 章）冲突，需要迁移；同时第 05 章尚可补充 PIC 的“系统架构图”“核心工作流图”“UI/UX 线框图”。
4. [06-implementation.md:L3-L35](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/06-implementation.md#L3-L35) 当前只有 Figure 6-1 Mermaid 图，尚未承接 `setup-api-config.png`、`review-journey.png` 以及 PIC 的实现级案例图。
5. [07-testing.md:L3-L74](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/07-testing.md#L3-L74) 已有 Figure 7-1、Figure 7-2 两张测试图；用户确认可再补 `log-structure-sample.png` 作为证据样例图。
6. [08-results-evaluation.md:L6-L92](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/08-results-evaluation.md#L6-L92) 已有完整结果图体系，用户确认本章继续以结果图为主，不额外插入产品截图。
7. [09-discussion-reflection.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/09-discussion-reflection.md) 与 [10-conclusion.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/10-conclusion.md) 当前没有自然匹配的现成图片，用户要求本轮不强行补图。

### 2.3 已识别并已由用户拍板的重复项
1. `setup-api-config.png`：源文档多处复用，**论文主安放章确定为第 06 章**。
2. `game-main-ui.png`：与 PIC 的 UI/UX 线框图主题接近，**第 05 章采用“真实截图 + 线框图”并存**。
3. `review-journey.png`：源文档与论文第 05 章重复，**论文主安放章确定为第 06 章**。
4. `log-structure-sample.png`：原可讲实现，也可讲证据链，**用户确定放第 07 章作为证据样例图**。
5. PIC 的“系统架构图”“核心工作流图”：与第 05 章已有设计说明相近，**用户确定作为补图加入第 05 章，而非替换现有图**。
6. PIC 的实现级案例图：用户确定第 06 章采用 **“单回合时序图 + 后台对比图”** 两张补图。

## 3. 提议的修改 (Proposed Changes)
### 3.1 目标修改文件
- [docs/thesis/02-introduction.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md)
- [docs/thesis/05-technical-design.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/05-technical-design.md)
- [docs/thesis/06-implementation.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/06-implementation.md)
- [docs/thesis/07-testing.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/07-testing.md)
- [docs/thesis/01-front-matter.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/01-front-matter.md)

### 3.2 章节级安放方案
#### 第 02 章
- 在 [02-introduction.md:L52-L56](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md#L52-L56) 用 PIC 的 **Teaser / Motivation 图** 替换当前 `setup-api-config.png`。
- 原因：第 02 章属于问题背景与研究动机，适合放“传统分支式文字游戏 vs What-if 动态生成系统”的概念对照图，不适合放实现层配置截图。

#### 第 03 章
- **不新增图片**。
- 原因：当前四个源文档内没有与文献综述天然匹配、且不显得突兀的图片；用户也要求对重复项逐项确认且不强行安放。

#### 第 04 章
- **保持不动**，继续使用现有 `fig-4-1-user-decision-dwell-time.svg`。
- 原因：该图已与方法章数据采集逻辑直接对应，不属于本轮需要搬运的重复资产。

#### 第 05 章
- 保留 `game-main-ui.png` 作为真实运行界面图。
- 将 `review-journey.png` 从第 05 章迁出，不再保留在本章。
- 新增 PIC 的 3 张图稿：
  1. 系统架构图；
  2. 核心工作流图；
  3. UI/UX 线框图。
- 章节意图：让第 05 章形成“真实界面截图 + 结构图 + 工作流 + 线框解析 + 记忆流 Mermaid”的完整设计层图组。

#### 第 06 章
- 新增 `setup-api-config.png`，放在实现开头或 Figure 6-1 附近，承接“配置 -> 运行时校验 -> 交互主循环”的实现叙述。
- 新增 `review-journey.png`，放在异步多模态完成/回顾旅程说明段附近。
- 新增 PIC 的 2 张图稿：
  1. 单回合交互时序图；
  2. Behind-the-scenes vs User View 后台对比图。
- 章节意图：第 06 章负责承接真实截图与实现级流程图，证明“系统如何落地为可运行实现”。

#### 第 07 章
- 保留现有 Figure 7-1 / Figure 7-2。
- 新增 `log-structure-sample.png` 作为日志证据样例图，安放在 [07-testing.md:L42-L45](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/07-testing.md#L42-L45) 附近更合适，用于支撑“统一测试口径 / trace-request-session 可追溯”这类表述。

#### 第 08 章
- **不新增截图或 PIC 补图**。
- 原因：本章已经形成完整结果图体系；用户已明确要求 07/08 章以结果图为主。

#### 第 09–10 章
- **不新增图片**。
- 原因：当前四个源文档内无自然匹配的成熟图片；用户明确要求“只放自然匹配，不强行加图”。

### 3.3 前言与图表清单同步
- 修改 [01-front-matter.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/01-front-matter.md) 的 Figures 列表，使新增/迁移后的 02、05、06、07 章图位与图题保持一致。
- 如 Figure 编号发生重排，需要同步更新对应章节图注与清单条目。

## 4. 假设与决策 (Assumptions & Decisions)
1. 本轮“放图片”指的是把四个源文档中的截图与 PIC.md 中的 Mermaid 图稿，安放到 [docs/thesis](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis) 的第 02–10 章正文中，而不是回头修改这四个源文档自身。
2. `setup-api-config.png`、`review-journey.png` 在论文中的主位置已由用户明确改判到第 06 章，因此执行时需要从当前第 02/05 章迁移或替换。
3. PIC 图稿的使用原则不是“全量塞满”，而是“优先补空缺”；因此第 08、09、10 章不为了凑图而新增不自然的图。
4. 对重复项的处理以用户已拍板结论为准，不再自行推翻：
   - 第 02 章放 Teaser 图；
   - 第 05 章放 `game-main-ui.png` + UI 线框图，并补系统架构图、核心工作流图；
   - 第 06 章放 `setup-api-config.png` + `review-journey.png` + 单回合时序图 + 后台对比图；
   - 第 07 章放 `log-structure-sample.png`；
   - 第 08 章保持结果图主导；
   - 第 09/10 章不强行补图。

## 5. 验证步骤 (Verification steps)
1. 检查 [02-introduction.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md)、[05-technical-design.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/05-technical-design.md)、[06-implementation.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/06-implementation.md)、[07-testing.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/07-testing.md) 中的图片路径均可解析。
2. 检查 Markdown 预览，确保新增 Mermaid 图与现有 Mermaid 图均能正常渲染，不出现与此前相同的语法兼容问题。
3. 检查 [01-front-matter.md](file:///d:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/01-front-matter.md) 的 Figures 列表是否与正文图题、图号一致。
4. 检查第 05/06 章是否因为新增图过多导致同类图紧邻重复；如确有密集排布，再按已确认方案做局部顺序微调，但不改变用户已定的章节归属。
