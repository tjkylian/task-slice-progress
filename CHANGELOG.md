# Changelog

All notable changes to `task-slice-progress` are documented in this file.

## [2.0.0] — 2026-12-23

### Added
- **Adaptive Task Scheduling (Levels 0–3)**: Single-agent default with dynamic selection between Direct (`Level 0`), Sequential (`Level 1`), Selective Delegation (`Level 2`), and Parallel (`Level 3`, default max 2 subagents) based on complexity, file overlap, coupling, context pressure, tool output size, initialization cost, parallel gain, and user preference.
- **Explicit cost metric separation**: Distinguishes main-agent context occupancy, cumulative tokens across all agents, actual inference cost, subscription quota consumption, and wall-clock time.
- **Subagent cost control**: Disables unauthorized recursive delegation, encourages reusing existing relevant subagents, requires minimal task briefs, enforces disjoint write scopes, and keeps structured returns concise (`Completed`, `Modified files`, `Verification`, `Open issues`).
- **Context & file reading optimization**: Adds selective reading, incremental reading, `git diff`-based context reuse, progressive disclosure, default ignore rules (`node_modules`, `dist`, `build`, `vendor`, caches), and concise build/error output filtering.
- **Updated `progress.md` v2.0 schema**: Structured sections (`Goal`, `Current State`, `Completed`, `Decisions`, `Validation`, `Next`, `Blockers`).
- **Supporting documentation**: Added `references/scheduling-guide.md`, `references/delegation-and-context.md`, `tests/test-scenarios.md` (Scenarios A–J), and `tests/validate-skill.mjs`.

### Changed
- `progress.md` updates moved from mandatory per-slice updates to milestone/blocker/compaction/recovery triggers.
- Continuous autonomous execution replaces mandatory `/compact` pause prompts.
- Rewrote `README.md` and `README.zh-CN.md` to align content, remove promotional/unverified claims, and add Mermaid workflow, platform guides, cost verification methodology, and known limitations.

### Removed
- Mandatory fixed slicing into 2–6 tasks (~1–3 files each).
- "Subagent isolation preferred" default rule.
- "Do not read target files in main conversation" rigid rule.
- Mandatory pause prompting the user to run `/compact` after every direct slice.
- Unverified quota-saving slogans and static format badges from documentation.

## [1.0.0] — Initial Release

- Initial `SKILL.md` with fixed 2–6 task slicing, subagent-preferred execution, `progress.md` checkpoints after each slice, and `/compact` reminders.
- MIT `LICENSE`, bilingual READMEs, and `examples/progress.md`.
