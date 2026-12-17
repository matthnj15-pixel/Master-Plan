# Master Plan development

The coordinator owns decisions, scope, interfaces, integration and GitHub. Nate owns gameplay acceptance and Stable. Default to the smallest playable change and keep the previous build recoverable.

## Route by consequence and difficulty

Run `npm run route -- low medium packs/01-main-street.json` with risk, complexity and the actual paths. Add `--run` to run the suggested iteration checks. Include all changed files. Unknown paths or no paths select the full suite. Raise risk for persistent loss, irreversible effects, shared contracts, offline installation and release boundaries. Complexity depends on uncertainty and coupling. A tiny migration is high risk.

| Risk / complexity | Low | Medium | High |
|---|---|---|---|
| Low | 0 | 1 | 2 |
| Medium | 1 | 2 | 3 |
| High | 3 | 3 | 4 |

- **0**. Handle text and small reversible tweaks directly. Verify the result.
- **1**. One owner, usually local or a content builder. Verify the data or affected component.
- **2**. Assign only independent slices. Target visible changes with browser checks and review material contracts.
- **3**. Freeze interfaces. Use an independent senior reviewer on the integrated revision and independent QA for affected player flows.
- **4**. Phase the work. Add recovery, compatibility and failure probes before integrating risky changes.

## Roles and budgets

Use the named role files in `.codex/agents` when supported. Check the session's available models. If overrides are unsupported or unavailable, use the closest permitted option or stay local. Log actual selection separately from the requested setting. Never claim a cost saving from a configured preference.

| Role | Default | Assignment |
|---|---|---|
| Coordinator | High reasoning for architecture | Decide, freeze interfaces, dispatch, integrate and publish |
| project_manager | Sol, medium | One read-only plan for substantial cross-layer work, acceptance IDs, sequencing and owners |
| content_builder | Luna, low | Existing capabilities and JSON, no simulation edits |
| frontend / backend | Sol, medium | UI and touch tests / engine rules and deterministic tests |
| playwright_qa | Terra, medium | Normal player controls and recovery, including model-free play |
| senior_reviewer | Astra, high | Independent integrated review of material risk |
| bug_squasher | Sol, medium | Reproducible failure needing a new owner |

## Execute once

1. Dispatch a compact brief with the outcome, base SHA, MP IDs, owned paths, dependencies, interface and finish check. Use specific requirement rows instead of sending entire histories. Keep one writer per file and up to two concurrent source writers in isolated branch worktrees. Give shared files a named owner. Serialize overlapping work.
2. Use targeted checks while building. After two identical failures, isolate a smaller reproduction or change approach. After one controlled retry of a blocked environment, record the missing condition and continue independent work. Preserve confirmed blockers. Put unrelated polish in the backlog.
3. Give QA and review the same integrated target. Reuse unchanged evidence under its original revision. Recheck affected dependencies after fixes. Link raw logs instead of duplicating reports. Return the diff, result, checks and blockers in about 250 words or less.
4. The integration owner runs the full repo gates and manages one PR per feature. CI, deployment, device tests and release approval remain distinct. If delegation is unavailable, identify self-review.

Use a single PR record. For the next ten tasks include tier, role count, actual models and tokens if exposed, repeated attempts, review rounds, elapsed time and escaped defects when known. Use "unavailable" for missing usage. Compare similar tasks and account for reopened defects.
