# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

一个轻量、零运行时依赖的 Agent Skill（`SKILL.md`），适用于 **Google Antigravity**、**OpenAI Codex**、**Claude Code** 及其他兼容 Agent Skills 的编程工具。

V2.0 用**智能任务调度（Adaptive Task Scheduling）**、**子 Agent 成本控制**、**选择性上下文卫生机制**以及**里程碑式进度持久化**，取代了 V1.0 中固定的切片数量和默认优先子 Agent 的规则。

## 核心能力

- **智能任务调度（Level 0–3）**：默认单 Agent 执行，仅在复杂度、隔离性或上下文规模确实值得付出调度开销时升级委派或并行。
- **全局成本意识**：关注*所有* Agent 的累计 Token 与实际成本，而不是只看主会话上下文长度。
- **上下文与文件读取优化**：按需搜索与局部读取、增量核验、`git diff` 复用、渐进式文档加载与输出过滤。
- **里程碑进度恢复（`progress.md`）**：仅在关键阶段、阻塞、压缩前或跨会话恢复时记录，避免简单任务产生形式主义文档。
- **连续自主执行**：移除每个切片完成后强制暂停提示 `/compact` 的机制，减少对用户的频繁打断。

## V1.0 与 V2.0 对比

| 维度 | V1.0 | V2.0 |
| :--- | :--- | :--- |
| 默认执行方式 | 优先为每个切片启动全新子 Agent | 默认单 Agent 执行 |
| 任务拆分 | 固定拆分为 2–6 个切片（每次 1–3 个文件） | 动态分级（Level 0–3），小任务不拆分 |
| 成本视角 | 主要关注缩小主上下文 | 区分主上下文、累计 Token、实际成本、订阅额度与执行时间 |
| `progress.md` | 每个切片完成后强制更新 | 仅在阶段完成、阻塞、压缩前、恢复或用户要求时更新 |
| 上下文管理 | 非子 Agent 模式下每切片暂停提醒 `/compact` | 正常连续执行；依赖平台自动压缩或 `progress.md` 恢复 |
| 读取策略 | 要求主会话不读取目标文件 | 选择性读取、增量读取、`git diff` 复用、输出过滤 |
| 子 Agent 控制 | 无并发上限与递归限制，仅 2–4 行摘要 | 默认最多 2 个并行、优先复用、禁止未授权递归、结构化 3–6 行返回 |

## 智能调度机制

离开 Level 0 前综合评估：任务复杂度、文件重叠程度、模块耦合程度、上下文压力、预期工具输出规模、重复初始化成本、并行收益以及用户对速度与成本的偏好。

- **Level 0 — Direct Execution（直接执行）**：简单 Bug 修复、文案修改、样式微调、单文件修改、明确的小需求。无需 `progress.md`、无需子 Agent、无需额外规划。
- **Level 1 — Sequential Execution（顺序执行）**：中型功能开发、连续修改同一模块、高度耦合的跨文件修改。主 Agent 连续完成并复用已加载上下文。
- **Level 2 — Selective Delegation（选择性委派）**：大规模日志分析、独立代码审计、大量文档阅读、独立技术调研。在平台与用户允许时，仅委派高上下文消耗的独立任务（优先 1 个子 Agent）。
- **Level 3 — Parallel Execution（并行执行）**：仅适用于输入输出真正独立、不存在文件写入冲突、且并行收益明显高于调度成本的模块。默认最多 2 个子 Agent。

完整决策矩阵与五项成本指标说明见 [references/scheduling-guide.md](references/scheduling-guide.md)。

## Anti-Overengineering（防过度工程）

V2.0 明确约束以下浪费行为：

- 不为了使用多 Agent 而人为拆分任务。
- 不为简单任务强行创建 `progress.md`。
- 不在初始化成本高于直接修改时启动子 Agent。
- 不把主上下文变短直接等同于总 Token 或订阅额度下降。
- 不为了节省 Token 省略关键构建、测试或质量验证。

## Token 优化原理

1. **Selective Reading（选择性读取）**：先搜文件名、函数名、类名和符号，再读取相关代码段。
2. **Incremental Reading（增量读取）**：避免反复完整读取未变化文件；文件变动后重新核验相关区域。
3. **Context Reuse（上下文复用）**：优先用 `git diff` 检查修改，避免重复加载整文件。
4. **Output Filtering（输出过滤）**：默认跳过 `node_modules`、`dist`、`build`、`vendor`、缓存与无关生成文件（必要时允许显式检查）；构建成功仅留摘要，失败时提取根因与附近上下文；避免将超长日志、Base64 或二进制内容直接塞入上下文。
5. **Progressive Disclosure（渐进式披露）**：保持 `SKILL.md` 精简；仅在需要时读取 [references/scheduling-guide.md](references/scheduling-guide.md) 与 [references/delegation-and-context.md](references/delegation-and-context.md)。

## 工作流程

```mermaid
flowchart TD
    A[接收任务] --> B{简单、单文件或需求明确?}
    B -- 是 --> L0[Level 0: 直接执行]
    B -- 否 --> C{模块独立且无写入冲突?}
    C -- 否 --> D{大体积日志/阅读/审计且允许委派?}
    D -- 否 --> L1[Level 1: 单 Agent 顺序执行]
    D -- 是 --> L2[Level 2: 选择性委派 - 1 个子 Agent]
    C -- 是 --> E{并行收益高于调度成本?}
    E -- 是 --> L3[Level 3: 并行执行 - 默认最多 2 个子 Agent]
    E -- 否 --> L1
    L2 --> V[核验 Diff 与验证证据]
    L3 --> V
    L1 --> M{阶段完成 / 阻塞 / 压缩前 / 恢复?}
    V --> M
    M -- 是 --> P[更新 progress.md]
    M -- 否 --> Done[完成任务]
    P --> Done
```

## 安装方式

### Windows（PowerShell）

全局安装（Antigravity / Agents）：

```powershell
$target = "$env:USERPROFILE\.agents\skills\task-slice-progress"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force SKILL.md, references $target
```

全局安装（Codex）：

```powershell
$target = "$env:USERPROFILE\.codex\skills\task-slice-progress"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force SKILL.md, references $target
```

### macOS / Linux

全局安装（Antigravity / Agents）：

```bash
mkdir -p ~/.agents/skills/task-slice-progress
cp -R SKILL.md references ~/.agents/skills/task-slice-progress/
```

全局安装（Codex）：

```bash
mkdir -p ~/.codex/skills/task-slice-progress
cp -R SKILL.md references ~/.codex/skills/task-slice-progress/
```

### 项目级安装

将 `SKILL.md`（以及可选的 `references/`）复制到 `<你的项目>/.agents/skills/task-slice-progress/`。

### Release 压缩包安装

从本仓库 Releases 页面下载 `task-slice-progress-v2.0.0.zip`，解压后将 `task-slice-progress` 目录放入对应 skills 目录即可。

## 各工具使用说明

- **Google Antigravity**：安装至 `~/.agents/skills/task-slice-progress/`。执行多文件工程任务时自然触发或显式提及（例如“使用 `task-slice-progress` 完成……”）。平台支持自动压缩时交给平台处理，无需中途打断。
- **OpenAI Codex**：安装至 `~/.codex/skills/task-slice-progress/`（或项目级 skills 目录）。分析大日志时优先配合命令行过滤，跨会话时使用 `progress.md` 接力。
- **Claude Code**：放入兼容的 skills 目录或适配进工作区说明。除非需要查看委派契约或成本权衡细节，否则无需预先加载 `references/`。

## 实际使用案例

- **单文件 Bug 修复（Level 0）**：“修复 `src/paginate.ts` 中的越界错误。”→ 直接修改并跑相关测试，不生成 `progress.md`。
- **高耦合重构（Level 1）**：“在鉴权中间件、API 处理函数与测试中重命名 `AccountTier`。”→ 单 Agent 连续完成并复用上下文，最后查看 `git diff` 与测试结果。
- **大日志分析（Level 2）**：“找出这个 4 万行 CI 日志的失败原因。”→ 允许时委派只读分析（或命令行过滤），仅返回根因与相关片段。
- **两个独立组件（Level 3）**：“分别实现独立的 `ChangelogModal` 和 `ShortcutsOverlay`。”→ 为最多 2 个子 Agent 分配互不重叠的写入范围，主 Agent 汇总 diff 并构建验证。
- **跨会话恢复**：“从 `progress.md` 继续。”→ 读取 [examples/progress.md](examples/progress.md) 所示的精简进度结构，直接从 `Next` 接力。

## 已知限制

- **无法读取精确剩余 Token**：大多数编程 Agent 无法从 Skill 内部读取真实的剩余上下文占比，本 Skill 禁止伪造该数值。
- **无内置自定义缓存 API**：Prompt 缓存是否生效完全取决于宿主平台与模型提供方。
- **调度依赖模型判断**：Level 0–3 的选择属于启发式决策，边界模糊的任务可能在执行中才动态升级。
- **基于指令的软约束**：作为纯文本 `SKILL.md`，实际效果取决于底层模型对指令的遵循程度以及宿主平台本身的工具能力。

## 成本验证方法

本仓库**不宣称**未经实测验证的 Token 节省百分比。实际成本差异取决于代码规模、模型单价、缓存命中与平台机制。

评估 `未使用 Skill`、`V1.0` 与 `V2.0` 的方法：
- 查看 [tests/test-scenarios.md](tests/test-scenarios.md) 中的 10 个可复现测试场景（A–J）及统计指标。
- 运行零依赖结构与合规验证脚本：

```bash
node tests/validate-skill.mjs
```

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。

## 开源许可证

[MIT](LICENSE)
