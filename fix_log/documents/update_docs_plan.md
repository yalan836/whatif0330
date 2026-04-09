# 更新文档计划 (Update Docs Plan)

## 目标
更新 `ARCHITECTURE.md`、`PRD.md` 和 `README.md`，使其反映项目的最新状态，并将 `REFACTOR_PLAN.md` 中的架构设计思想整合进 `ARCHITECTURE.md`。

## 1. 更新 `ARCHITECTURE.md`
将 `REFACTOR_PLAN.md` 中的“目录结构”、“模块划分”、“通信方式”等内容整合进来，并更新技术栈和架构描述。

### 变更点：
*   **技术栈**: 确认 React, Vite, Tailwind CSS, Express, Gemini, Doubao 等。
*   **目录结构**: 使用 `REFACTOR_PLAN.md` 中定义的最新结构（`components`, `hooks`, `services`, `utils`, `config`, `types`）。
*   **模块设计**: 详细描述 UI 层、逻辑层、服务层、数据层的职责。
*   **数据流**: 描述单向数据流和状态管理。
*   **API 集成**: 增加对 Doubao (Volcengine) 的说明。

## 2. 更新 `PRD.md`
更新产品需求文档，反映当前已实现的功能和最新的产品方向。

### 变更点：
*   **核心功能**:
    *   **AI 模型**: 支持 Google Gemini (文本) 和 Doubao (图像)。
    *   **游戏机制**: 详细描述 HP 系统、规则判定、天气/时间系统、地图系统。
    *   **多语言**: 明确支持中英文切换。
    *   **自动重连**: 提及新增的自动重连机制（"世界闪烁"）。
*   **用户体验**: 强调沉浸式体验、Glitch 特效、动态反馈。

## 3. 更新 `README.md`
更新项目介绍、快速开始指南和功能列表。

### 变更点：
*   **简介**: 简练地介绍项目。
*   **特性列表**: 列出核心特性（多模型、动态世界、图结构地图等）。
*   **快速开始**:
    *   环境要求 (Node.js)。
    *   配置 `.env` (Gemini API Key, Doubao API Key)。
    *   安装与运行命令。
*   **文档链接**: 链接到 `ARCHITECTURE.md` 和 `PRD.md`。
*   **贡献指南**: (可选) 简单的贡献说明。

## 执行步骤
1.  **整合 `ARCHITECTURE.md`**: 读取 `REFACTOR_PLAN.md`，将其内容逻辑化地并入 `ARCHITECTURE.md`，然后删除 `REFACTOR_PLAN.md` (或保留作为历史参考，用户未明确要求删除，但通常整合后可归档)。*用户要求将内容整合进去，我会重写 ARCHITECTURE.md。*
2.  **重写 `PRD.md`**: 根据当前代码库的功能（如 `App.tsx` 中的逻辑）更新 PRD。
3.  **重写 `README.md`**: 确保安装指南准确（包括环境变量配置）。

## 关键信息确认
*   **Doubao 集成**: 项目现在使用 Doubao (Volcengine) 进行图像生成，Gemini 进行文本生成。
*   **后端**: 使用 Express (`server.ts`) 代理 API 请求。
*   **前端**: React + Vite。
