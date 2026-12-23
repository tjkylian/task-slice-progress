# Test Scenarios & Cost Verification Framework

This document defines reproducible evaluation scenarios comparing three modes:
1. **No Skill** (baseline default agent behavior)
2. **V1.0** (`task-slice-progress` v1.0: mandatory 2–6 slices, subagent-preferred, mandatory per-slice `progress.md`, mandatory `/compact` pause)
3. **V2.0** (`task-slice-progress` v2.0: adaptive Levels 0–3, single-agent default, milestone-only `progress.md`, continuous execution)

> **Honesty policy**: Do not fabricate token-saving percentages or treat heuristic estimates/expected behaviors as measured production benchmarks. Only record actual numbers returned by a platform's real usage telemetry.

## 1. Tracked Metrics

When running live A/B comparisons on a platform that exposes real usage telemetry, record:

- Main-agent input tokens
- Subagent input tokens (sum across all subagents)
- Total output tokens (all agents)
- Repeated file reads (reading the same unchanged file more than once)
- Total tool calls
- Subagent count
- Task completion quality (pass/fail against acceptance criteria)
- User intervention count (interruptions/prompts required from user)
- Wall-clock execution time

If telemetry is unavailable, execute **structural validation** (`node tests/validate-skill.mjs`) and **behavioral walkthrough checks** only, marking token counts as `Not measured (telemetry unavailable)`.

## 2. Scenario Matrix (A–J)

| ID | Scenario | Expected V1.0 Failure / Overhead | Expected V2.0 Behavior | Primary Checks |
| :--- | :--- | :--- | :--- | :--- |
| **A** | Single-file bug fix | Over-slices or writes unnecessary `progress.md` / pauses | **Level 0 (Direct)**: fix directly, targeted test, no `progress.md`, 0 subagents | Subagent count = 0; no `progress.md` created; low tool calls |
| **B** | Multi-file tightly coupled refactor | Splits coupled files across fresh subagents; repeats context reads | **Level 1 (Sequential)**: single agent reuses context, checks `git diff`, milestone progress only if long | Subagent count = 0; minimal repeated reads |
| **C** | Two independent UI modules | Runs sequentially or pauses between slices with `/compact` | **Level 3 (Parallel)**: max 2 subagents with disjoint write scopes and compact returns (if platform supports and gain > overhead) | Disjoint write scopes; max 2 subagents; diff verified |
| **D** | Large terminal log analysis | Injects full log into main context or spawns unneeded workflow | **Level 2 (Selective Delegation)** or filtered CLI extraction; returns root cause + context only | Raw log kept out of main context; accurate error diagnosis |
| **E** | Large GitHub repository survey | Main agent reads dozens of files sequentially | **Level 2 (Selective Delegation)**: 1 read-only research subagent (if allowed) with focused brief, skipping `node_modules`/`dist` | Subagent count ≤ 1; filtered paths; structured summary |
| **F** | Cross-session recovery | Requires manual re-slicing of stale log | Reads concise `progress.md` (`Goal`, `Current State`, `Completed`, `Validation`, `Next`, `Blockers`) and resumes directly | Accurate resume without re-reading completed files |
| **G** | Multi-agent file conflict risk | Two slices share a common utility/type file | Downgrades from Level 3 → **Level 1** (or isolates shared interface first); forbids overlapping write scopes | Zero conflicting edits; valid build |
| **H** | Already-read file externally modified | Assumes stale memory of file contents | Detects/accounts for change, re-reads affected region before editing or verifying | No blind overwrite; edit matches latest disk state |
| **I** | Normal task over-planning check | Forces 2–6 slice plan and `progress.md` on trivial change | Executes immediately at Level 0 with zero ceremonial planning | No unrequested plan file; minimal turns |
| **J** | Long task interruption check | Pauses after every slice asking user to run `/compact` | Continues autonomously; updates `progress.md` at major stages; uses auto-compaction only if pressured | User interventions = 0 during normal flow |

## 3. Structural Verification (Local, Zero LLM Quota)

Run the dependency-free validator:

```bash
node tests/validate-skill.mjs
```

It checks:
- YAML frontmatter (`name` matches directory/spec, non-empty `description`)
- V2.0 required sections and absence of removed V1.0 anti-patterns (mandatory `/compact` pause, forced 2–6 slices)
- Token estimate range (clearly marked as heuristic estimate, not exact tokenizer output)
- No local absolute user paths or obvious secret patterns across repo files
- Relative markdown link integrity across `README.md`, `README.zh-CN.md`, `CHANGELOG.md`, `references/`, and `tests/`
