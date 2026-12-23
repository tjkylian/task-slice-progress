---
name: task-slice-progress
description: Reduce cumulative agent token cost and context bloat via adaptive scheduling (Levels 0-3), selective delegation, incremental reading, and milestone progress persistence. Use for multi-file tasks, audits, log analysis, or long sessions; execute trivial edits directly.
---

# Task Slice Progress v2.0

Lower cumulative tokens, redundant reasoning, context bloat, and wasted tool calls across all agents without hurting quality, completeness, or autonomy.

Smaller main-agent context != lower total tokens, cost, quota, or time. Weigh all five separately.

## 1. Adaptive Scheduling

Default to **single-agent execution**. Pick the lightest level by complexity, file overlap, coupling, context pressure, output size, re-init cost, parallel gain, and user preference:

- **Level 0 — Direct**: Bug fixes, copy/style tweaks, single-file or small clear tasks. Act directly; no `progress.md`, subagents, or extra planning.
- **Level 1 — Sequential**: Medium features or coupled cross-file edits in one module. One agent reuses loaded context; log progress only at milestones.
- **Level 2 — Selective Delegation**: Large logs, independent audits, bulk docs, or standalone research. If allowed, delegate high-context independent work; prefer **1 subagent**.
- **Level 3 — Parallel**: Truly independent modules/I/O, disjoint write scopes, and parallel gain > scheduling cost. Default max **2 subagents** unless requested and justified.

Never split work artificially just to use multiple agents.

## 2. Subagent Cost Control

- No subagents by default; no unauthorized recursive delegation.
- Reuse an existing relevant subagent when supported.
- Pass only paths, scope, acceptance criteria, and constraints—not full history.
- Assign disjoint write scopes; avoid duplicating shared dependency reads.
- Return 3–6 lines (more evidence only when complex): **Completed**, **Modified files**, **Verification**, **Open issues**.
- Review diffs and verification evidence; skip redundant full audits, never critical checks.

## 3. Context & Reading

- **Selective**: Search filenames/symbols first; read targeted ranges.
- **Incremental**: Don't re-read unchanged files; re-verify affected regions after changes.
- **Reuse**: Prefer `git diff` over re-reading whole files.
- **Progressive**: Load extra skills/references only on demand; never invent caching APIs.
- **Filter**: Skip `node_modules`, `dist`, `build`, `vendor`, caches, and generated files by default (inspect when needed). Summarize passing builds; extract errors + context on failure. Keep huge logs, Base64, and binaries out of context.

## 4. `progress.md`

Skip for trivial tasks and small steps. Update only on: major milestone, blocker, imminent compaction, session switch/recovery, or user request. Keep brief, overwrite stale lines, preserve other valid tasks, and exclude history dumps, secrets, and verbose reasoning.

```markdown
# Task Progress
## Goal
## Current State
## Completed
## Decisions
## Validation
## Next
## Blockers
```

## 5. Context Management

Run continuously—never pause after each slice to ask for `/compact`. Use platform auto-compaction under real pressure, or update `progress.md` to recover. Never interrupt frequently, assume exact remaining tokens, or fabricate usage percentages.
