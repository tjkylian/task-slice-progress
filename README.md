# task-slice-progress

[English](README.md) | [简体中文](README.zh-CN.md)

A lightweight, dependency-free Agent Skill (`SKILL.md`) for **Google Antigravity**, **OpenAI Codex**, **Claude Code**, and other Agent Skills-compatible coding tools.

Version 2.0 replaces rigid task slicing and subagent-first defaults with **adaptive task scheduling**, **subagent cost controls**, **selective context hygiene**, and **milestone-based progress persistence**.

## Core Capabilities

- **Adaptive Task Scheduling (Levels 0–3)**: Defaults to single-agent execution and escalates to delegation or parallelism only when complexity, isolation, or context volume justifies the overhead.
- **Cost-Aware Delegation**: Controls cumulative token cost across *all* agents, not just the main session context window.
- **Context & File Reading Hygiene**: Selective symbol/range reading, incremental verification, `git diff` reuse, progressive disclosure, and output filtering.
- **Milestone-Based Recovery (`progress.md`)**: Persists concise state when switching sessions, hitting blockers, or preparing for compaction—without ceremonial updates on small tasks.
- **Autonomous Continuity**: Removes forced `/compact` pauses after every slice so tasks finish with fewer interruptions.

## V1.0 vs V2.0

| Dimension | V1.0 | V2.0 |
| :--- | :--- | :--- |
| Default execution | Preferred fresh subagent per slice | Single-agent default |
| Task slicing | Fixed 2–6 slices (~1–3 files each) | Dynamic (Levels 0–3); no slicing for small tasks |
| Cost model | Focused on shrinking main context | Tracks main context, total tokens, inference cost, quota, and latency separately |
| `progress.md` | Mandatory update after every slice | Updated only at milestones, blockers, compaction, recovery, or request |
| Context reset | Paused after each direct slice to prompt `/compact` | Continuous execution; relies on platform compaction or `progress.md` |
| Reading strategy | Avoid reading target files in main session | Selective, incremental reading, `git diff` reuse, output filtering |
| Subagent control | Unbounded fresh spawns; 2–4 line summary | Max 2 parallel by default, reuse when supported, no recursive spawning, structured 3–6 line return |

## Adaptive Scheduling

Before leaving Level 0, evaluate: task complexity, file overlap, module coupling, context pressure, expected tool output size, repeated initialization cost, parallel gain, and user speed/cost preference.

- **Level 0 — Direct Execution**: Simple bug fixes, copy edits, style tweaks, single-file edits, clear small requests. No `progress.md`, no subagent, no extra planning.
- **Level 1 — Sequential Execution**: Medium features, consecutive edits within a module, tightly coupled cross-file changes. One agent reuses already-loaded context.
- **Level 2 — Selective Delegation**: Large log analysis, independent code audits, bulk documentation reading, standalone research. When platform and user allow, delegate only high-context independent work (prefer 1 subagent).
- **Level 3 — Parallel Execution**: Only when modules and I/O are truly independent, file write scopes do not overlap, and parallel gain clearly exceeds scheduling cost. Default max 2 subagents.

See [references/scheduling-guide.md](references/scheduling-guide.md) for the full decision matrix and cost metric definitions.

## Anti-Overengineering

V2.0 explicitly prevents planning and coordination waste:

- Never split a task artificially just to use multiple agents.
- Never create `progress.md` for trivial edits.
- Never spawn subagents when initialization overhead exceeds doing the edit directly.
- Never assume shrinking main-agent context automatically reduces total tokens or subscription quota.
- Never skip required builds, tests, or verification just to save tokens.

## Token Optimization Principles

1. **Selective Reading**: Search filenames, functions, classes, and symbols first; read targeted line ranges instead of whole files.
2. **Incremental Reading**: Skip re-reading unchanged files; re-verify affected regions after internal or external modifications.
3. **Context Reuse**: Inspect changes via `git diff` instead of reloading entire files.
4. **Output Filtering**: Exclude `node_modules`, `dist`, `build`, `vendor`, caches, and unrelated generated files by default (inspect explicitly when needed). Summarize passing builds; extract root-cause errors plus nearby context on failure. Keep huge logs, Base64, and binary blobs out of context.
5. **Progressive Disclosure**: Keep `SKILL.md` compact; load [references/scheduling-guide.md](references/scheduling-guide.md) and [references/delegation-and-context.md](references/delegation-and-context.md) only when needed.

## Workflow

```mermaid
flowchart TD
    A[Incoming Task] --> B{Small, single-file, or clear?}
    B -- Yes --> L0[Level 0: Direct Execution]
    B -- No --> C{Independent modules with disjoint writes?}
    C -- No --> D{High-volume read/logs/audit & delegation allowed?}
    D -- No --> L1[Level 1: Sequential Execution]
    D -- Yes --> L2[Level 2: Selective Delegation - 1 Subagent]
    C -- Yes --> E{Parallel gain > scheduling cost?}
    E -- Yes --> L3[Level 3: Parallel Execution - Max 2 Subagents]
    E -- No --> L1
    L2 --> V[Diff & Verification Evidence]
    L3 --> V
    L1 --> M{Milestone / Blocker / Compaction / Recovery?}
    V --> M
    M -- Yes --> P[Update progress.md]
    M -- No --> Done[Complete Task]
    P --> Done
```

## Installation

### Windows (PowerShell)

Global install for Agents / Antigravity:

```powershell
$target = "$env:USERPROFILE\.agents\skills\task-slice-progress"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force SKILL.md, references $target
```

Global install for Codex:

```powershell
$target = "$env:USERPROFILE\.codex\skills\task-slice-progress"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force SKILL.md, references $target
```

### macOS / Linux

Global install for Agents / Antigravity:

```bash
mkdir -p ~/.agents/skills/task-slice-progress
cp -R SKILL.md references ~/.agents/skills/task-slice-progress/
```

Global install for Codex:

```bash
mkdir -p ~/.codex/skills/task-slice-progress
cp -R SKILL.md references ~/.codex/skills/task-slice-progress/
```

### Project-Level Install

Copy `SKILL.md` (and optionally `references/`) into `<your-project>/.agents/skills/task-slice-progress/`.

### Release ZIP

Download the `task-slice-progress-v2.0.0.zip` archive from the repository Releases page and extract the `task-slice-progress` folder into your skills directory.

## Tool Usage Guides

- **Google Antigravity**: Place the skill in `~/.agents/skills/task-slice-progress/`. Invoke naturally for multi-file engineering tasks or reference it explicitly (`Use task-slice-progress to ...`). When compaction is supported, let the platform handle it rather than pausing mid-task.
- **OpenAI Codex**: Place the skill in `~/.codex/skills/task-slice-progress/` (or the project skills folder). Rely on targeted shell filtering for logs and use `progress.md` to resume across separate runs.
- **Claude Code**: Place in a compatible skills directory or adapt into your workspace instructions. Keep `references/` unloaded unless reviewing delegation contracts or cost trade-offs.

## Practical Examples

- **Single-file bug fix (Level 0)**: *"Fix the off-by-one error in `src/paginate.ts`."* → Edits directly, runs the relevant test, skips `progress.md`.
- **Coupled refactor (Level 1)**: *"Rename `AccountTier` across the auth middleware, API handlers, and tests."* → Works sequentially in one context, inspects `git diff`, runs tests.
- **Large log analysis (Level 2)**: *"Find why CI failed in this 40,000-line log."* → Delegates read-only analysis (if permitted) or filters via CLI, returning only the root cause and relevant snippet.
- **Two decoupled widgets (Level 3)**: *"Implement the standalone `ChangelogModal` and `ShortcutsOverlay` components."* → Assigns disjoint file write scopes to at most 2 subagents, then checks diffs and runs the build.
- **Cross-session recovery**: *"Resume from `progress.md`."* → Reads the concise checkpoint format shown in [examples/progress.md](examples/progress.md) and continues from `Next`.

## Known Limitations

- **No direct token telemetry**: Most coding agents cannot read exact remaining context window percentages from inside a skill; this skill never fabricates those numbers.
- **No custom caching APIs**: Prompt caching behavior depends entirely on the host platform and model provider.
- **Heuristic scheduling**: Choosing between Levels 0–3 relies on agent judgment; ambiguous tasks may occasionally escalate later than ideal.
- **Documentation-level enforcement**: As a prompt-based `SKILL.md`, compliance depends on the underlying model following instructions and the host tool's available capabilities.

## Cost Verification Method

This repository does **not** claim unverified percentage savings. Real cost differences depend on codebase size, model pricing, prompt caching, and host tooling.

To evaluate `No Skill` vs `V1.0` vs `V2.0`:
- Review the reproducible 10-scenario matrix (A–J) and tracked telemetry fields in [tests/test-scenarios.md](tests/test-scenarios.md).
- Run the zero-dependency structural and hygiene validator:

```bash
node tests/validate-skill.mjs
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
