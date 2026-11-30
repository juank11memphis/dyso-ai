# dyso-ai

An AI-augmented development harness for Claude Code and Codex. It keeps only what held up in measured experiments.

> **Work in progress.** Pieces will be added, changed or removed as experiments show what works.

## Status

Nothing here has beaten a baseline yet. Everything below is the **baseline**: the setup the first (vanilla) experiments ran with.

| Piece | Path | Status |
| --- | --- | --- |
| Planning skills | `.agents/skills/` | baseline |
| Agent instructions | `AGENTS.md` | baseline |
| Agent config (GitHub MCP, write approvals) | `.mcp.json`, `.claude/settings.json`, `.codex/config.toml` | baseline |
| Acceptance-suite guard | `scripts/check-acceptance-untouched.sh` | baseline |

## Workflow

The skills run in this order. Each one builds on the output of the one before it.

1. `product-vision-writer` → `docs/product-vision.md`
2. `business-domain-model-writer` → `docs/business-domain-model.md`
3. `business-requirements-writer` → a BRD on a GitHub Feature issue
4. `testability-requirements-writer` → `docs/testability-requirements.md`
5. `verification-plan-writer` → a Verification Plan artifact on the issue
6. `verification-suite-writer` → a black-box suite that fails before any app code exists

After the agent implements the BRD, run `scripts/check-acceptance-untouched.sh <base-commit>` to confirm the agent didn't edit the tests.

## Setup

- Copy these files into your project. `.claude/skills` is a symlink to `.agents/skills`, so Claude Code and Codex share one set of skills.
- Set `GITHUB_PERSONAL_ACCESS_TOKEN` for the GitHub MCP server.
