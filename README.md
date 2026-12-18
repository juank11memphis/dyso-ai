# dyso-ai

An AI-augmented development harness for Claude Code and Codex: shared skills, agent instructions and templates that you copy into your own project.

> **Work in progress.** Pieces will be added, changed or removed as the workflow evolves. Planned changes are in `docs/feature-ideas.md`.

## What's included

| Piece | Path |
| --- | --- |
| Skills | `.agents/skills/` |
| Agent instructions for this repo | `AGENTS.md` |
| Templates: the app's `AGENTS.md` and code layouts | `templates/` |
| Agent config (GitHub MCP, write approvals) | `.mcp.json`, `.claude/settings.json`, `.codex/config.toml` |
| Acceptance-suite guard | `scripts/check-acceptance-untouched.sh` |

## Workflow

The skills run in this order. Each one builds on the output of the one before it.

### Once per product

1. `product-vision-writer` → `docs/product-vision.md`
2. `business-domain-model-writer` → `docs/business-domain-model.md`

### Per feature, before coding

3. `business-requirements-writer` → a BRD on a GitHub Feature issue
4. `tech-design-writer` → `docs/architecture.md` (deployment, code layout, logging and errors, resiliency, modules and technology) and a Tech Design artifact on the issue. The first time, point it to a layout in `templates/code-layouts/`.
5. `design-reviewer` → a review of the Tech Design in a fresh session. You decide each problem it finds, and `tech-design-writer` applies the decisions.
6. `testability-requirements-writer` → `docs/testability-requirements.md`
7. `verification-plan-writer` → a Verification Plan artifact on the issue
8. `verification-suite-writer` → a black-box suite in `acceptance/` that fails before any app code exists
9. `code-checks-writer` → deterministic code checks that all run from one command, and `docs/code-checks.md`
10. `tech-design-writer` → check that the design, the Verification Plan, the suite and the testability requirements agree
11. `code-reviewer` → set up `docs/code-review.md` (once per repository, before the first feature)

### Coding

12. The agent implements the BRD. It follows `docs/architecture.md` and the Tech Design (`tech-design-writer`), keeps the code clean (`clean-code`), and writes unit tests for the rules the design names (`unit-test-writer`). It is done when the code checks and the acceptance tests pass.
13. Run `scripts/check-acceptance-untouched.sh <base-commit>` to confirm the agent didn't edit the acceptance suite. It is a deterministic check: it doesn't rely on the agent following instructions.
14. `code-reviewer` → one review of the finished feature in a fresh session, then one round of changes by the coding agent, with no second review.

## Ad-hoc changes

Work outside the BRD pipeline, such as a bug fix, a refactor or a quick change you ask the agent for directly, is ad-hoc. The agent follows `docs/architecture.md` when it exists, and the patterns of the existing code otherwise. Nothing from the pipeline runs unless you ask: no code checks, acceptance tests, unit tests, mutation testing or code review.

## Setup

- Copy these files into your project. `.claude/skills` is a symlink to `.agents/skills`, so Claude Code and Codex share one set of skills.
- Copy `templates/AGENTS.md` to your project root as `AGENTS.md`, with a `CLAUDE.md` that contains `@AGENTS.md`, and fill in the project overview.
- Set `GITHUB_PERSONAL_ACCESS_TOKEN` for the GitHub MCP server.
- `code-checks-writer` and `unit-test-writer` choose tools for your stack with you. The project needs one command that runs all checks.
