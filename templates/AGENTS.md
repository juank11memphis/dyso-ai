# AGENTS.md

## Project overview

<!-- Copy this file to your project root as AGENTS.md (and a CLAUDE.md containing `@AGENTS.md`), then replace this overview. -->

<What this app is and who it is for, in two or three sentences.>

<!-- dyso-ai:start. An update replaces everything up to dyso-ai:end. Write your own instructions outside these markers. -->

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

To implement a BRD, follow "Implementing a BRD" below, from start to finish.

Ad-hoc work outside a BRD, such as a bug fix or a small change asked for directly, follows `docs/architecture.md` but runs none of these unless the user asks.

If a decision you need is in none of these, ask the user. Once it is settled, record it in the document that owns it, not only in the chat.

## One branch and one pull request per BRD

Everything a BRD changes in the repository ships in one pull request: the preparation (documents, acceptance tests, code checks) and the implementation.

- Before writing the first file for a BRD, create its branch from an up-to-date `main`, with the Feature issue's number in the name. If the BRD already has a branch, continue on it.
- Never put the preparation on its own branch, and never open or merge a pull request for it alone. The pull request is opened once, in step 4 below.
- Keep the preparation and the implementation in separate commits.

## Implementing a BRD

Being asked to implement a BRD is approval for every step here, including commits, the push, the pull request and the reviewer. Do them in order, without asking between them. `<base>` is the last commit on the BRD's branch before any application code, with all of its preparation.

1. **Build.** Use the BRD's branch, as "One branch and one pull request per BRD" says.
   - If the Feature issue already records `<base>`, keep it. Otherwise merge an up-to-date `main` into the branch, commit any preparation left, and record that commit's full hash as `<base>` in a comment on the issue, before writing application code.
   - Never move `<base>` later, and never rebase, amend or squash the branch: the checks and the reviewer compare against it. If the branch needs `main` again, merge it in.
   - Do every item of the Tech Design's checklist, as the `dyso-tech-design-writer` skill says under "When coding".
2. **Get to green.** Work until all three pass. Fix the code, never a test or a check:
   - the code checks in `docs/code-checks.md`
   - the acceptance tests in `docs/verification-suite.md`
   - the Tech Design's checklist, with its command in `docs/code-checks.md`, except for deviations you will report
3. **Prove the tests are untouched.** Commit, then run `scripts/check-acceptance-untouched.sh <base>`. If it fails only because merging `main` brought in other features' tests, keep them and say so in the pull request. Otherwise, restore `acceptance/` from `<base>` and go back to step 2. The files under "Protected files" in `docs/code-checks.md` must not change either.
4. **Open the pull request** into `main`. Link the Feature issue, and give `<base>`, the result of each command above, every deviation from the design and why.
5. **Get the one review.** Start a reviewer in a fresh session, as the `dyso-code-reviewer` skill and `docs/code-review.md` say. Never review your own code, and never ask for a second review.
6. **Make the one round of changes.** Do or decline each request, with a reason. Then repeat steps 2 and 3, and push.
7. **Finish.** Wait for the pull request's GitHub checks to pass. Add to the pull request what the review asked for, what was done or declined, and anything it left for the user. Then report to the user. Never merge: the user does.

Stop and ask the user only when:

- a decision you need is in none of the documents, or two of them contradict each other
- a test or a check looks wrong, or cannot pass without changing it
- a step cannot run, such as when Docker is missing or the reviewer cannot be started

The feature is not done while any step is missing. If you stop early, say which steps are left.

<!-- dyso-ai:end -->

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
