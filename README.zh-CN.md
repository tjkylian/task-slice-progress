# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

一个轻量级的 Agent Skill（`SKILL.md`），适用于 **Google Antigravity**、**Claude Code**、**Codex** 及其他兼容 `SKILL.md` 的 AI 编程助手。

在执行大型任务（如 UI 大改、跨文件重构）时，通过以下方式有效避免上下文膨胀和额度/Token 过度消耗：
1. **任务切片**：将大需求拆分为 2–6 个独立的小任务（每次只处理 1–3 个文件或单个组件）。
2. **隔离执行**：优先使用子代理（Subagent）独立执行每个小任务，避免大量文件读取污染主对话上下文；或通过 `/compact` 与新会话接力。
3. **进度持久化**：每完成一个小任务，自动将已完成内容、修改文件与下一步计划写入精简的 `progress.md`，随时可无痛恢复。

## 安装方式

### 全局安装（Antigravity / Agents）
将 `SKILL.md` 复制到全局 skills 目录：

```bash
# macOS / Linux
mkdir -p ~/.agents/skills/task-slice-progress
cp SKILL.md ~/.agents/skills/task-slice-progress/

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.agents\skills\task-slice-progress"
Copy-Item SKILL.md "$env:USERPROFILE\.agents\skills\task-slice-progress\"
```

### 项目级安装
将 `SKILL.md` 复制到 `<你的项目>/.agents/skills/task-slice-progress/SKILL.md`。

## 使用方法

在发起大型任务时直接触发该 Skill：
- *“使用 `task-slice-progress` 来重构控制台 UI。”*
- *“读取 `progress.md` 继续。”*（在新会话中接力时）

## 开源协议

MIT
