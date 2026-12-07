# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Skill Format](https://img.shields.io/badge/Format-SKILL.md-green.svg)](SKILL.md)

一个轻量级的 Agent Skill（`SKILL.md`），适用于 **Google Antigravity**、**Claude Code**、**Codex** 及其他兼容 `SKILL.md` 的 AI 编程助手。

告别“改一次 UI 直接干掉 50% 额度”的痛点。`task-slice-progress` 通过**任务切片、隔离执行、进度持久化**，把大任务拆小、把上下文压薄，让额度消耗可控、随时可接力。

## 为什么需要它？

在长对话里做大改时，每次读写文件和工具调用都会把历史上下文滚雪球一样重新发送一遍，不仅额度烧得极快，模型推理质量也会随上下文膨胀而下降。

| 未使用 `task-slice-progress` | 使用 `task-slice-progress` |
| :--- | :--- |
| 单个长对话读取 20+ 文件，上下文雪崩 | 自动拆分为 2–6 个小切片（每次仅 1–3 个文件） |
| 每轮重复发送海量历史记录，额度暴涨 | 子代理隔离执行，主对话上下文始终保持轻量 |
| 额度耗尽或中断后极难无缝继续 | 每步自动更新 `progress.md`，新开对话即可无痛接力 |

## 工作流程

```
大型任务
   │
   ▼
[1. 切片] ──▶ 拆分为 2–6 个独立小任务 + 初始化 progress.md
   │
   ▼
[2. 隔离] ──▶ 每次只执行 1 个切片（优先派发独立子代理）
   │
   ▼
[3. 落盘] ──▶ 更新 progress.md ──▶ 提示 /compact 或新开会话 ──▶ 下一个切片
```

可以查看 [examples/progress.md](examples/progress.md) 了解实际的进度文件示例。

## 安装方式

### 全局安装（Antigravity / Agents）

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

[MIT](LICENSE)
