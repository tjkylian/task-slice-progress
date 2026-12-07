# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Skill Format](https://img.shields.io/badge/Format-SKILL.md-green.svg)](SKILL.md)

A lightweight Agent Skill (`SKILL.md`) for **Google Antigravity**, **Claude Code**, **Codex**, and other `SKILL.md`-compatible AI coding agents.

Stop burning 50% of your quota on a single large UI overhaul or multi-file refactor. `task-slice-progress` keeps your context lean and predictable by slicing work, isolating execution, and persisting state to `progress.md`.

## Why?

Long-running coding sessions accumulate massive context from repeated file reads and tool outputs—every turn re-sends the entire history, causing token usage to snowball and reasoning quality to drop.

| Without `task-slice-progress` | With `task-slice-progress` |
| :--- | :--- |
| One giant session reads 20+ files | Splits work into 2–6 focused slices (1–3 files each) |
| Context bloats every turn until auto-compaction | Subagent isolation keeps main context tiny |
| Hard to resume if quota runs out mid-task | `progress.md` checkpoints let you resume in any fresh session |

## How It Works

```
Large Task
   │
   ▼
[1. Slice] ──▶ Break into 2–6 independent slices + init progress.md
   │
   ▼
[2. Isolate] ─▶ Run 1 slice via fresh Subagent (or direct execution)
   │
   ▼
[3. Persist] ─▶ Update progress.md ──▶ /compact or New Session ──▶ Next Slice
```

See [examples/progress.md](examples/progress.md) for a sample checkpoint file.

## Installation

### Global (Antigravity / Agents)

```bash
# macOS / Linux
mkdir -p ~/.agents/skills/task-slice-progress
cp SKILL.md ~/.agents/skills/task-slice-progress/

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.agents\skills\task-slice-progress"
Copy-Item SKILL.md "$env:USERPROFILE\.agents\skills\task-slice-progress\"
```

### Project-level

Copy `SKILL.md` into `<your-project>/.agents/skills/task-slice-progress/SKILL.md`.

## Usage

Trigger it naturally when starting a large task:
- *"Use `task-slice-progress` to refactor the dashboard UI."*
- *"Continue from `progress.md`."* (when resuming in a fresh session)

## License

[MIT](LICENSE)
