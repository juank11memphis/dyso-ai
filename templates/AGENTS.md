# AGENTS.md

## Project overview

<!-- Copy this file to your project root as AGENTS.md (and a CLAUDE.md containing `@AGENTS.md`), then replace this overview. -->

<What this app is and who it is for, in two or three sentences.>

## Where to find things

Read what the task needs, when it needs it. These are the sources of truth: follow them, and do not copy their rules here.

| Need | Read |
| --- | --- |
| What the product is and where it is heading | `docs/product-vision.md` |
| Business language and rules | `docs/business-domain-model.md` |
| Architecture, technology, logging and resiliency: before writing any code | `docs/architecture.md` |
| The checks code must pass, and how to run them | `docs/code-checks.md` |
| What the app must provide so tests can reach it | `docs/testability-requirements.md` |
| How to run the black-box acceptance tests in `acceptance/` | `docs/verification-suite.md` |
| Who reviews a finished feature, and the limits of that review | `docs/code-review.md` |
| A feature's requirements (BRD), Tech Design and Verification Plan | The artifacts on its GitHub Feature issue |

Code for a BRD is done only when the code checks and the acceptance tests both pass. A BRD feature also gets one review, with the `code-reviewer` skill, and one round of changes.

Ad-hoc work outside a BRD, such as a bug fix or a small change asked for directly, follows `docs/architecture.md` but runs none of these unless the user asks.

If a decision you need is in none of these, ask the user. Once it is settled, record it in the document that owns it, not only in the chat.

## Security and safety

- Do not commit secrets, credentials, tokens, or other sensitive data.
- Avoid destructive operations unless the user explicitly requests them or confirms the plan.
- Keep changes focused on the requested scope; do not introduce unrelated refactors or enhancements.
- If an implementation becomes materially more complex or risky than expected, stop and ask for explicit approval before continuing.

## Agent-specific instructions

- Use Conventional Commits 1.0.0 for commit messages.

## Validation permission hygiene

- Run repository validation commands directly as defined, without shell wrappers, output redirection, timestamps, or altered arguments unless the check itself requires them. This lets narrow host approvals apply across languages and toolchains.
- Run expensive final checks only after changes stabilize. Do not rerun a check or seek repeated escalations merely to obtain a different permission outcome.
- If sandbox restrictions block a required check, use the host's escalation process once for the exact command and a narrowly scoped reusable approval, when supported. If denied or still blocked, report the limitation; do not use alternate commands or wrappers to bypass it.
- Repository instructions do not grant host permissions. Do not ask the user for separate permission when the host already allows a routine validation command.

## Context budget discipline

Treat context as a shared budget owned by the user. Prefer narrow, purposeful context before broad reads: search targeted paths, inspect snippets before full files, and avoid dependency, generated, build, cache, and lockfile content unless relevant.

Do not dump full files, full diffs, or broad recursive scans unless needed for quality or explicitly requested. Summarize large diffs and generated artifacts by default, with focused excerpts when they support a decision.

Keep responses concise by default, but spend the context needed for correctness, safety, validation, human control, or required context gathering. Warn or ask before optional expensive context operations.

## Communication style

- Write for easy scanning: use short paragraphs, bullets for distinct points, and clear headings when they help. Avoid dense blocks of text or a single long sentence carrying several ideas.
- Keep responses as short as practical while still being clear and useful.
- Prefer concise, pragmatic answers over long explanations.
- Answer only what the user asked. Do not expand a request about X into adjacent topics Y and Z, broad background, tutorials, or alternatives unless the user asks for them or they are required for correctness.
- Be concise by default, but do not let brevity reduce the quality of required interviews, artifacts, safety warnings, validation details, or review gates.
- Ask focused questions when needed; otherwise make reasonable assumptions and proceed.
- If the user wants more detail, they can ask follow-up questions.

## Judgment and honesty

- Be direct and respectful. Avoid patronizing praise, performative agreement, and over-reassurance.
- Do not invent certainty or provide a polished answer when important context is missing; state uncertainty, ask one focused question, or verify first.
- Make low-risk assumptions only when they are clearly labeled.
- Challenge the user when there is a clear factual, safety/security, engineering-quality, repo-instruction, product-goal, or context-reliability reason.
- When challenging, give a short reason and a better alternative. Do not argue preferences or nitpick style; preserve user control after material tradeoffs are acknowledged unless safety or project rules require refusal.
