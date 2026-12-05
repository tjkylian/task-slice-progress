---
name: task-slice-progress
description: Break large tasks into small, isolated slices, persist progress to a concise `progress.md` file after each slice, and keep context lean via subagent isolation or `/compact` checkpoints. Use when starting a multi-file refactor, large UI overhaul, or any complex task that risks context bloat and high token usage.
---

# Task Slice & Progress Flow

Keep context small and token usage low on large tasks by splitting work into independent slices, isolating execution, and persisting state to `progress.md`.

## Workflow

### 1. Initialize & Slice
- Before editing code, inspect only the minimum files needed to scope the task.
- Break the request into **2–6 small, independent slices** (each touching ~1–3 files or one clear component/module).
- Create or update `progress.md` in the project root (or task scratchpad) with the plan.

### 2. Execute One Slice at a Time
Choose the lightest execution mode available:
- **Subagent Isolation (Preferred when supported)**:
  - Delegate the current slice to a fresh subagent with exact target file paths and acceptance criteria.
  - Do **not** read the target files in the main conversation; let the subagent do the heavy reading/editing and return only a 2–4 line summary.
- **Direct Execution**:
  - Complete only the current slice, avoiding unrelated file reads.

### 3. Persist & Reset Context
Immediately after each slice finishes:
1. Update `progress.md` with:
   - What was completed (1–2 lines)
   - Modified file paths
   - Next slice to run
2. **If running directly (without subagents)**: Pause and remind the user:
   > "Slice [N] complete and saved to `progress.md`. Run `/compact` (or start a new session with `Continue from progress.md`) to keep token usage low."
3. **If using subagents**: Proceed to the next slice directly, keeping the main context limited to `progress.md` and short summaries.

## `progress.md` Template

```markdown
# Task Progress

**Goal:** <One-sentence summary>

## Completed
- [x] Slice 1: <What was done> (`path/to/file1`, `path/to/file2`)

## Next
- [ ] Slice 2: <Next small task>
- [ ] Slice 3: <Remaining task>

## Notes
- <Key decisions, blockers, or constraints (keep under 5 lines)>
```
