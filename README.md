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
| Installer, for the terminal and as a library | `install.sh`, `installer/` |

## Workflow

The skills run in this order. Each one builds on the output of the one before it.

### Once per product

1. `dyso-product-vision-writer` → `docs/product-vision.md`
2. `dyso-business-domain-model-writer` → `docs/business-domain-model.md`

### Per feature, before coding

Each BRD gets one branch and one pull request, which hold both what these steps write and the implementation. The agent creates the branch when the first file is written, and doesn't open a pull request for the preparation alone.

3. `dyso-business-requirements-writer` → a BRD on a GitHub Feature issue
4. `dyso-tech-design-writer` → `docs/architecture.md` (deployment, code layout, logging and errors, resiliency, modules and technology) and a Tech Design artifact on the issue. The first time, point it to a layout in `templates/code-layouts/`.
5. `dyso-design-reviewer` → a review of the Tech Design in a fresh session. You decide each problem it finds, and `dyso-tech-design-writer` applies the decisions.
6. `dyso-testability-requirements-writer` → `docs/testability-requirements.md`
7. `dyso-verification-plan-writer` → a Verification Plan artifact on the issue
8. `dyso-verification-suite-writer` → a black-box suite in `acceptance/` that fails before any app code exists
9. `dyso-code-checks-writer` → deterministic code checks that all run from one command, and `docs/code-checks.md`
10. `dyso-tech-design-writer` → check that the design, the Verification Plan, the suite and the testability requirements agree
11. `dyso-code-reviewer` → set up `docs/code-review.md` (once per repository, before the first feature)

### Coding

Ask the agent to implement the BRD, with the link to its Feature issue. It does the rest without asking between steps, as "Implementing a BRD" in the app's `AGENTS.md` says:

12. **Build:** on the same branch, it commits what is left of the preparation and records that commit on the Feature issue as the base commit. Then it follows `docs/architecture.md` and the Tech Design (`dyso-tech-design-writer`), keeps the code clean (`dyso-clean-code`), and writes unit tests for the rules the design names (`dyso-unit-test-writer`).
13. **Get to green:** it works until the code checks, the acceptance tests and the design's checklist pass.
14. **Prove the tests are untouched:** it runs `scripts/check-acceptance-untouched.sh <base-commit>`, which compares the tests with the base commit.
15. **Open the pull request,** with the result of each command and every deviation from the design.
16. **Get the one review:** `dyso-code-reviewer`, in a fresh session, then one round of changes with no second review. Steps 13 and 14 run again.
17. **Report to you.** It stops earlier only when it needs a decision, a test or a check looks wrong, or a step cannot run.

You merge. Before you do, run `scripts/check-acceptance-untouched.sh <base-commit>` yourself, with the base commit recorded on the Feature issue: it is deterministic, so you don't have to rely on the agent's report. Check that the base commit has no application code. The acceptance tests are new in this pull request, so review them too.

## Ad-hoc changes

Work outside the BRD pipeline, such as a bug fix, a refactor or a quick change you ask the agent for directly, is ad-hoc. The agent follows `docs/architecture.md` when it exists, and the patterns of the existing code otherwise. Nothing from the pipeline runs unless you ask: no code checks, acceptance tests, unit tests, mutation testing or code review.

## Install

You need Node.js 20 or newer.

```sh
git clone git@github.com:juank11memphis/dyso-ai.git
git -C dyso-ai checkout v1.2.0
./dyso-ai/install.sh path/to/your-repo
```

Pick the newest version from the repository's tags. `.dyso-ai-version` in your repo records the one you installed. From a commit that isn't a release, it records something like `1.1.0-dev.c220091`.

Then, in your repo:

1. Fill in the project overview at the top of `AGENTS.md`.
2. Set `GITHUB_PERSONAL_ACCESS_TOKEN` in your environment.
3. Review the changes with git and commit them.

**To update,** run `git fetch --tags` in `dyso-ai`, check out the newer version and run `install.sh` again. It never touches your code, `docs/` or `acceptance/`.

### What it keeps

- **`AGENTS.md` and `CLAUDE.md`:** all your content stays. `AGENTS.md` gets one section between the `dyso-ai:start` and `dyso-ai:end` markers, and `CLAUDE.md` gets a reference to `AGENTS.md`. An update replaces what is between the markers, so write your own instructions outside them.
- **Skills:** yours stay unchanged. dyso-ai's start with `dyso-`, and an update replaces only those it installed.
- **Agent settings:** your values win, and only missing ones are added.

Whatever could not be added is listed at the end, with the reason.

### As a library

```js
import { needs, plan, version } from "dyso-ai";
```

`plan` takes what `needs` asks for and returns every change to make. It reads and writes nothing in the repository itself. The types are in `installer/index.d.ts`.

## Development

`npm test` runs the unit tests. There is nothing to install first.

## Releases

Versions are `MAJOR.MINOR.PATCH`:

- **Major:** repositories that have dyso-ai, or dyso-ai-cloud, must adapt.
- **Minor:** new or changed skills or features.
- **Patch:** fixes.

To release, set `version` in `package.json` in a pull request, merge it, and tag that commit with the same number and a `v`, such as `v1.1.0`.
