# Delegation & Context Hygiene Reference

Reference documentation for `task-slice-progress` v2.0. Load only when configuring delegation contracts or diagnosing context bloat.

## 1. Subagent Delegation Brief Template

Pass only what the subagent needs—never the full conversation transcript:

```markdown
Task: <One-sentence goal>
Write scope: <Exact files/directories allowed to edit, or read-only>
Read first: <Specific entry files or symbol names>
Constraints: <API contracts, style rules, things NOT to touch>
Verification: <Targeted command or check to run>
Return format: Completed / Modified files / Verification / Open issues (3-6 lines for simple tasks)
```

## 2. Subagent Return Contract

Simple tasks (target 3–6 lines):

```markdown
Completed: Updated error handling for empty CSV rows.
Modified: src/parser.ts, tests/parser.test.ts
Verification: `npm test -- parser.test.ts` passed (12/12).
Open issues: None.
```

Complex tasks may include concise supporting evidence (diff summary, failing test snippet, exact line numbers, or unresolved trade-offs).

## 3. Coordination Safety Rules

- **No recursive delegation**: Subagents must not spawn further subagents unless explicitly authorized.
- **Disjoint write ownership**: Never assign overlapping files to parallel agents.
- **External modification handling**: If a previously read file changed on disk, re-read only the changed or relevant region before editing or approving diffs.
- **Diff-first review**: Main agent inspects `git diff` and test output instead of re-reading every modified file from scratch.
- **Quality floor**: Never skip type checks, relevant unit tests, security checks, or build verification just to shave tokens.

## 4. Reading & Output Filtering Rules

- Default ignore list for broad searches: `node_modules/`, `dist/`, `build/`, `out/`, `vendor/`, `.cache/`, `__pycache__/`, lockfile diffs unless dependency changes are in scope.
- Inspect ignored directories explicitly when debugging bundling, generated code, or third-party package behavior.
- For successful builds/tests: retain command name, exit status, and short summary counts.
- For failed builds/tests: extract the first root-cause error block and surrounding lines; avoid pasting thousands of repeating warnings.
- Never paste raw Base64, compiled bundles, binary dumps, or multi-megabyte log files directly into context. Filter with shell tools first.

## 5. Platform Compatibility Notes

Do not assume non-existent APIs or undocumented caching layers across tools:

- **Google Antigravity**: Supports `SKILL.md` skills and subagent tools when enabled in the session; follow active workspace rules and built-in compaction.
- **OpenAI Codex**: Supports `SKILL.md` skills in user or repo skill directories; rely on concise terminal output filtering and `progress.md` for cross-session continuity.
- **Claude Code**: Supports `SKILL.md`-compatible workflows and built-in context compaction; keep skill instructions lean to avoid repeating overhead on every turn.
- **Other agents**: Any agent that reads `SKILL.md` YAML frontmatter can apply these rules directly without runtime dependencies.
