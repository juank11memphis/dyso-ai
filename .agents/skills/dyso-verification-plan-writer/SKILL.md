---
name: dyso-verification-plan-writer
description: Write a human-reviewed, implementation-agnostic black-box verification plan for one BRD, from its acceptance criteria and docs/testability-requirements.md only, published as a Verification Plan artifact on the BRD's GitHub Feature issue.
---

# Verification Plan Writer

## Purpose

Write a verification plan for one BRD: black-box scenarios that check each acceptance criterion from outside the app, through its public interfaces, for a human to review before tests are written from it.

The plan is the reviewed link between a BRD and its tests. It is implementation-agnostic: it names no app internals and no test framework, so it can become automated tests in any tool or be run by hand.

This skill owns only verification plans. It does not own BRDs, testability requirements, test code, or app design.

## Scope: black-box only

- Plan only scenarios that act and observe through the public interfaces listed in `docs/testability-requirements.md`, such as a browser on the web UI, an API, or a CLI.
- Never plan unit tests, integration tests, or any check that names or depends on internal code, storage, or structure.
- Plan only what the acceptance criteria require. Never add checks that no acceptance criterion asks for, such as extra accessibility, performance, or security checks.
- Find UI elements by their visible text and role, taken from the BRD. Never use CSS selectors, test IDs, or other implementation details.
- Never name a test framework, tool, tool command, or judge model. Write steps and expected results in plain terms that any tool or a person can follow.

## Scenario kinds

- `test` — The result is fixed by the app or the fakes, such as exact text, a page shown, or stored state. Checked once, deterministically, with the app's fakes.
- `eval` — The result depends on what a model says or decides, such as whether a reply reflects something, or whether content was kept out. Checked with the real model, by a judge against a rubric.

Choose the kind per scenario from its expected result. Default to `test`; evals call the real model and a judge on every run, so they are slow and cost money. Plan an `eval` only when no deterministic check through the fakes can decide the result, and state why in its `Why eval` line.

- Keep evals few. When several acceptance criteria are observed through the same steps, cover them with one eval whose rubric holds a criterion for each, instead of one eval per criterion.
- When a scenario's result has both parts, such as a model reply that must end with exact text, split it if the fakes can produce the deterministic part: that part is a `test`. Otherwise it is an `eval` with the exact text as one rubric criterion.
- An eval scenario must rely on the testability requirements' real-model switch and programmatic interface; if they are missing, route the gap upstream.

## Required sources

Read only these sources:

- The BRD artifact on the Feature issue the user names.
- `docs/testability-requirements.md`.
- The existing Verification Plan artifact on that Feature issue, if present.

Do not read the Product Vision, the Business Domain Model, or app code. The BRD is self-contained, and scenarios must depend only on the BRD and the testability requirements, so they work against any implementation.

If the BRD is missing, stop and tell the user to define it with `dyso-business-requirements-writer`. If `docs/testability-requirements.md` is missing, stop and tell the user to create it with `dyso-testability-requirements-writer`.

## Stop on upstream gaps

Before drafting, check every acceptance criterion. Never guess around a gap; stop and route it upstream.

If an acceptance criterion depends on an external system, public interface, or condition that `docs/testability-requirements.md` does not cover:

1. Stop before drafting.
2. Tell the user which acceptance criterion is blocked and what is missing.
3. Provide this prompt, adapted:

```txt
Use dyso-testability-requirements-writer to revise docs/testability-requirements.md. Cover what this BRD needs: <external systems, public interfaces, or conditions>, from <Feature issue link>. Return to dyso-verification-plan-writer once the document is updated.
```

If an acceptance criterion cannot be checked from outside, is ambiguous, or conflicts with another entry:

1. Stop before drafting.
2. Tell the user which acceptance criterion is affected and why.
3. Provide this prompt, adapted:

```txt
Use dyso-business-requirements-writer to revise the BRD on <Feature issue link>. Fix <acceptance criterion IDs>: <why each cannot be tested as written>. Return to dyso-verification-plan-writer once the BRD is updated.
```

## Output location

Use the project's GitHub repository. Confirm that its remote and connected GitHub tools can read issues and read and write issue artifacts. If access is missing, explain what is blocked and how to restore it. Do not substitute a local file.

- Publish the plan as an artifact named `Verification Plan` on the same Feature issue as its BRD.
- Before publishing, check whether that issue already has a `Verification Plan` artifact. If it does, update it in place; never create a second one.
- After publishing, read back the artifact to confirm its identity, content, and link. On an uncertain write, read back before retrying; do not create duplicate artifacts.
- The artifact is the only output. Do not create a local plan or an on-disk copy. If publication cannot be confirmed, report the confirmed facts and the blocked action without claiming the plan exists.

## Interview posture

The human is the reviewer. Propose, then ask them to correct it.

- This review is mandatory. Ask at least one explicit user-facing question before writing.
- Open with a coverage map: each acceptance criterion, the scenarios you would plan for it, and each scenario's kind, with a one-line reason for each eval. Then ask one focused question about the highest-risk mapping, such as an acceptance criterion that needs a specific starting state, a condition from a fake, or a kind that could go either way.
- Ask one focused question at a time, with your recommended answer so the user can confirm or correct it.
- Do not ask what the BRD or the testability requirements already answer.
- Before writing, perform one final check-in in the spirit of: "I am clear on my end. Are you good, or is there anything else you want to cover before I proceed?"

For a revision, read the existing Verification Plan artifact first and use it as the starting point. State what changed in the BRD or the testability requirements, such as added, changed, or removed acceptance criteria, and ask about that only. Do not re-ask settled decisions. Apply the rules to the whole plan, including unchanged scenarios, and preserve existing IDs.

## Document shape

````markdown
# <Feature Name> Verification Plan

## Sources
- BRD: <Feature issue link>, artifact last updated <timestamp>.
- Testability requirements: `docs/testability-requirements.md` at commit `<short hash>`.

## Coverage
Summary of each scenario's `Covers` line.

| Acceptance criterion | Scenarios |
| --- | --- |
| AC-01 | TS-01 |

## Supersedes
- <Existing scenario ID and title, and its suite file, copied from the BRD's `Supersedes`> — <The AC in this BRD and the TS in this plan that replace it, or "removed".>

## Scenarios

### TS-01 — <Short scenario name>
- Kind: test.
- Covers: AC-01.
- Uses: <TR IDs this scenario relies on>.
- Starting state: <State from the testability requirements, such as a reset app and a fresh browser.>
- Fixtures: <Test data this scenario needs, such as a fake user's exact claims. Omit if none.>
- Steps:
  1. <One action through a public interface, naming elements by visible text and role.>
- Expected:
  - <One or two observable results, with exact text in backticks, copied from the acceptance criterion.>

### TS-02 — <Short eval scenario name>
- Kind: eval.
- Covers: AC-02.
- Why eval: <Why no deterministic check through the fakes can decide this result.>
- Uses: <TR IDs, including the real-model switch and the programmatic interface>.
- Starting state: <As for a test.>
- Fixtures: <Inputs, such as the user messages to send.>
- Steps:
  1. <One action, such as sending a message; steps may span several turns.>
- Rubric:
  - <One yes/no criterion a judge can decide from the observed replies or reads, taken from the acceptance criterion.>
- Samples: 1.
- Pass: The sample meets every rubric criterion.
````

### Writing rules

- Pin the sources:
  - Record the BRD artifact's last-updated timestamp from GitHub. If GitHub does not provide one, record the date read and say so.
  - Record the commit of `docs/testability-requirements.md`. If that file has uncommitted changes, stop and ask the user to commit it first, on the BRD's branch and without a separate pull request, so the hash matches what the plan used.
- Each scenario's `Covers` line is the source of truth for coverage. The `Coverage` table is a summary; before publishing, confirm it matches every `Covers` line exactly.
- Every acceptance criterion in the BRD must be covered by at least one scenario, including failure and unexpected-state criteria.
- Define the exact fixtures each scenario needs, such as a fake user's name and whether it has a `picture` claim. Fixtures belong in the plan, not in `docs/testability-requirements.md`, which stays generic. Fixtures must only use conditions the testability requirements say a fake can produce.
- Each eval scenario has a `Why eval`, `Rubric`, `Samples`, and `Pass` instead of `Expected`. Each rubric criterion must be yes/no, decidable from what the scenario observes, and taken from the acceptance criterion; copy exact text in backticks.
- Each eval runs one sample and passes when it meets every rubric criterion. Use more samples only when the user asks for them; then state `Samples: <N>` and `Pass: At least <k> of <N> samples meet every rubric criterion.`
- Each `Expected` result must be observable through a public interface. Copy exact text and values from the acceptance criterion, in backticks.
- Each scenario must start from a state the testability requirements can produce, and must name the TR IDs it relies on.
- Scenarios must be independent: none may rely on another having run first.
- Use the BRD's terms exactly, and the BRD's subject name for the product.
- Give each scenario a stable `TS-01` identifier. Preserve existing IDs when editing or reordering; never renumber or reuse removed IDs. When an acceptance criterion is removed from the BRD, remove its scenarios and retire their IDs.
- Keep each scenario short: a few steps and one or two expected results.
- Copy every entry of the BRD's `Supersedes` section into the plan's `Supersedes` section, so `dyso-verification-suite-writer` can retire those scenarios without reading the BRD. Omit the section when the BRD has none.

## Final response behavior

Report the confirmed Feature issue and Verification Plan artifact links, or the blocked action if publication remains uncertain. Briefly list what changed in bullets. End with one concrete, context-appropriate next action for the user, usually implementing automated tests from this plan with `dyso-verification-suite-writer`; suggest it without starting it. Do not paste the full plan unless requested.
