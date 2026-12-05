# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

A lightweight Agent Skill (`SKILL.md`) for **Google Antigravity**, **Claude Code**, **Codex**, and other `SKILL.md`-compatible AI coding agents.

It prevents context bloat and excessive token/quota consumption during large tasks (such as UI overhauls or multi-file refactors) by:
1. **Slicing** large requests into small, independent units of work (1–3 files per slice).
2. **Isolating** execution per slice using subagents (so heavy file reads stay out of the main context) or prompting `/compact` / new-session checkpoints.
3. **Persisting** concise state to `progress.md` after every slice so you can resume cleanly at any time.

## Installation

### Global (Antigravity / Agents)
Copy `SKILL.md` into your global skills directory:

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

Simply ask your agent to perform a large task, or explicitly mention the skill:
- *"Use `task-slice-progress` to refactor the dashboard UI."*
- *"Continue from `progress.md`."* (when resuming in a fresh session)

## License

MIT
