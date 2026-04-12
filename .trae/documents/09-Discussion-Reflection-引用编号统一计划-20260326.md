# Plan：完成第09章 Discussion and Reflection（含 reference 补充与编号统一）

## Summary
- 目标：完成可直接入稿版第09章，写作风格为“学术审慎”，仅使用项目真实数据，不编纂。
- 联动范围：按“最小必要改动”同步微调第08章与第10章；同步更新第12章与第13章。
- 引用策略：全论文统一改为数字编号；在第2/3/9章末增加“编号对照”；参考文献格式统一 APA。
- 已确认新增文献方向与条目：新增 2 条（Agile + Technical Debt）  
  - Beck et al., 2001（Agile Manifesto）  
  - Kruchten et al., 2012（Technical Debt）

## Current State Analysis
- 第09章当前为空壳结构，仅有小节标题与占位符，未形成论证闭环：  
  - [09-discussion-reflection.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/09-discussion-reflection.md#L1-L21)
- 第08章内容完整且基于真实测试数据，可作为第09章讨论证据基础：  
  - [08-results-evaluation.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/08-results-evaluation.md#L1-L141)
- 第10章目前为占位，需与第09章结论边界保持一致：  
  - [10-conclusion.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/10-conclusion.md#L1-L14)
- 当前参考章仅有 5 条 APA 条目，正文主要采用 Author-Year 而非编号：  
  - [12-references.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/12-references.md#L1-L17)  
  - [02-introduction.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md#L5-L7)  
  - [03-literature-review.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/03-literature-review.md#L4-L25)
- 第13章为占位状态，可用于承接“阅读但未直接引用”条目并做去重：  
  - [13-bibliography.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/13-bibliography.md#L1-L14)

## Proposed Changes

### 1) 完成第09章主文（核心交付）
- 文件：[09-discussion-reflection.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/09-discussion-reflection.md)
- 变更内容（按现有小节结构落地）：
  - 9.1 成果与局限：严格引用第08章已验证结果，明确“文本链路稳定”与“多模态边界未闭环”的双面结论。
  - 9.2 改进与未来工作：只写可执行改进项，全部可回溯到现有缺口（如 6.3.3/6.3.7、问卷有效评分空白等）。
  - 9.3 个人反思：聚焦工程决策、证据意识、可复现实践，不扩展到无数据支撑的叙事。
  - 9.4 项目管理反思：以“迭代与范围控制”为主线，引用已确认 Agile 文献支撑方法论表述。
  - 9.5 风险管理：区分技术风险/评估风险/外部依赖风险，逐条给出可操作缓解策略。
- 引用写法：
  - 文内统一数字编号（如 [1], [2]）。
  - 本章末新增“引用编号对照（编号→APA）”。

### 2) 全论文引用编号统一（最小影响实现）
- 文件：
  - [02-introduction.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/02-introduction.md)
  - [03-literature-review.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/03-literature-review.md)
  - [09-discussion-reflection.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/09-discussion-reflection.md)
- 变更内容：
  - 将现有 Author-Year 文内引用改为统一数字编号。
  - 在第2/3/9章末新增“编号对照”，保证读者可在章节内快速核对来源。
  - 保持正文论述不做不必要重写，仅处理引用表达与最小衔接语句。

### 3) 参考文献与书目同步更新
- 文件：
  - [12-references.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/12-references.md)
  - [13-bibliography.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/13-bibliography.md)
- 变更内容：
  - 第12章：在现有5条基础上新增并核验 2 条已确认文献（Beck 2001、Kruchten 2012），统一 APA 格式与编号顺序。
  - 第13章：去重并整理“非正文直接引用”条目，确保与第12章无重复。
  - 建立稳定映射：文内编号 ↔ 第12章编号 ↔ 各章“编号对照”一致。

### 4) 最小必要联动微调第08章与第10章
- 文件：
  - [08-results-evaluation.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/08-results-evaluation.md)
  - [10-conclusion.md](file:///D:/Desktop/FINAL/ProjectCode/What_if_01/What-if_Video0317/docs/thesis/10-conclusion.md)
- 变更内容：
  - 第08章：仅修正与第09章边界口径可能冲突的句子（不改数据、不改图表、不扩写实验）。
  - 第10章：补全与第09章一致的收束结论与未来工作连接，避免“结果-讨论-结论”断裂。

## Assumptions & Decisions
- 决策：全论文（至少现有含文内引用章节）统一数字编号，不保留 Author-Year 文内样式。
- 决策：第2/3/9章末新增“编号对照”；第12章作为唯一权威参考清单（APA）。
- 决策：新增文献固定为 2 条：Beck et al., 2001；Kruchten et al., 2012。
- 约束：全部论点只来源于仓库内真实工件与已确认文献；无法证实信息不写入正文。
- 执行规则：若实施中出现“证据不足但会影响结论”的点，先形成疑点清单并向你逐条确认，再继续落文。

## Verification Steps
- 文献一致性校验：
  - 检查第2/3/9章全部文内编号均可在第12章找到唯一映射。
  - 检查第2/3/9章“编号对照”与第12章编号完全一致。
  - 检查第12章全部条目为 APA 格式；第13章与第12章无重复。
- 内容真实性校验：
  - 抽检第09章每条关键论断是否可回溯至第08章结果或项目现有工件。
  - 对“风险/改进/反思”段落执行“可证据化”审查，删除无证据叙述。
- 章节联动校验：
  - 第08/09/10三章关于结论边界（文本链路、回归残留风险、用户证据不足）表述一致。
  - 完成状态 checklist 与实际文本状态一致（避免“已完成”与正文空缺冲突）。
