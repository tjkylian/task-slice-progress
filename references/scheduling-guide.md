# Adaptive Scheduling Guide

Reference documentation for `task-slice-progress` v2.0. Load only when designing or auditing multi-step execution strategy.

## 1. Five Distinct Cost Metrics

Do not equate a smaller main-agent context window with lower overall cost. Track these separately:

1. **Main-agent context occupancy**: How much prompt/history lives in the coordinator session.
2. **Cumulative token consumption**: Sum of input + output tokens across the main agent and every subagent.
3. **Actual inference cost**: Price-weighted spend factoring input/output rates, model tier, and any real platform prompt caching (never assumed).
4. **Subscription quota consumption**: How a provider counts turns, requests, weighted model usage, or burst limits against a user plan.
5. **Wall-clock execution time**: Total elapsed time including delegation overhead, cold starts, and waiting for parallel branches.

A fresh subagent often lowers metric #1 while *increasing* metrics #2 and #3 because system prompts, instructions, repo conventions, and shared dependencies are reloaded.

## 2. Decision Factors

Evaluate before leaving Level 0:

- **Task complexity**: Single change vs. multi-stage engineering work.
- **File overlap**: Do subtasks touch the same files or exports?
- **Module coupling**: Does changing A alter types, contracts, or behavior of B?
- **Context pressure**: Are raw inputs large (logs, specs, wide repo scans) compared to what the main agent needs to keep?
- **Expected tool output size**: Will commands return megabytes of output vs. a few lines?
- **Repeated initialization cost**: How much context must each fresh agent re-read?
- **Parallel gain**: Can independent work genuinely finish faster without merge conflicts?
- **User preference**: Did the user prioritize speed, minimum quota, or step-by-step visibility?

## 3. Level Matrix

| Level | When to Use | Agents | `progress.md` | Typical Examples |
| :--- | :--- | :--- | :--- | :--- |
| **Level 0: Direct** | Small, clear, isolated | 1 (main) | No | Typo fix, CSS tweak, single-file bug fix |
| **Level 1: Sequential** | Medium or tightly coupled | 1 (main) | Milestone-only | Multi-file refactor, feature in one module |
| **Level 2: Selective Delegation** | High-volume read/research with compact output | 1 main + 1 subagent (preferred) | Milestone-only | Huge build logs, standalone audit, doc survey |
| **Level 3: Parallel** | Truly independent modules & disjoint writes | 1 main + max 2 subagents (default) | At launch/sync/done | Two decoupled UI widgets, separate packages |

## 4. Anti-Overengineering Rules

- Do not plan a multi-slice roadmap for a 10-line change.
- Do not split tightly coupled edits across agents just because there are 4 files.
- Do not create `progress.md` as ceremony when the task will finish in one short session.
- Upgrade from Level 0 → 1 or Level 1 → 2 only when real scope or context pressure warrants it.
- Prefer finishing directly if delegation setup costs more than doing the edit inline.
