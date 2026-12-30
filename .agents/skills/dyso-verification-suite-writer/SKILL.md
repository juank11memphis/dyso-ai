---
name: dyso-verification-suite-writer
description: Turn one BRD's Verification Plan artifact into a runnable black-box test suite, using repo-level tooling decisions recorded in docs/verification-suite.md (researched on the web and chosen by the user when missing), and confirm every scenario runs and fails for the right reason before the app is implemented.
---

# Verification Suite Writer

## Purpose

Turn one Verification Plan into an executable, black-box test suite that runs against the app from outside, through the public interfaces in `docs/testability-requirements.md`.

The suite is written before the app exists. It is done only when every scenario is discovered, runs, and fails because the app behavior is missing, not because the suite is broken.

This skill owns the test suite and `docs/verification-suite.md`. It does not own BRDs, Verification Plans, `docs/testability-requirements.md`, or app code.

## Scope: black-box only

- Implement exactly the scenarios in the Verification Plan. Never add, drop, merge, or reinterpret scenarios, steps, or expected results.
- Act and observe only through the public interfaces and test hooks the testability requirements define. Never import, read, or depend on app code, storage, or internal structure.
- Find UI elements by visible text and role, as the plan names them. Never use CSS selectors, test IDs, or other implementation details.
- Never write or change app code. The suite must not constrain how the app is built beyond what the testability requirements already state.
- Keep the suite self-contained: its own directory, its own dependencies, and its own run command, independent of the app's tech stack.
- Implement `Kind: test` scenarios as tests and `Kind: eval` scenarios as eval cases, using the recorded tooling for each. Implement each rubric criterion, sample count, and pass threshold exactly as the plan states.
- Build the test-side support the plan assumes, such as fake-provider fixture users, files served by the test side, or crafted protocol responses. This is part of making the suite runnable, not extra scope.

## Required sources

Before doing any work, read:

- `docs/testability-requirements.md`. Always read it first.
- `docs/verification-suite.md`, if present.
- The Verification Plan artifact on the Feature issue the user names.
- The existing suite files for that Feature, if present.
- The suite files named in the plan's `Supersedes` section, if any.

Do not read the BRD, the Product Vision, the Business Domain Model, or app code. The Verification Plan is the reviewed source for what to test.

Confirm that the project's GitHub remote and connected GitHub tools can read issues and issue artifacts. If access is missing, explain what is blocked and stop.

If `docs/testability-requirements.md` is missing, stop and tell the user to create it with `dyso-testability-requirements-writer`. If the Verification Plan is missing, stop and tell the user to write it with `dyso-verification-plan-writer`.

## Stop on upstream gaps

Never guess around a gap; stop and route it upstream.

If a scenario needs something the app must provide but the testability requirements do not cover, such as a fake setting, a test hook, or a reset guarantee:

1. Stop before writing that scenario.
2. Tell the user which scenario is blocked and what is missing.
3. Provide this prompt, adapted:

```txt
Use dyso-testability-requirements-writer to revise docs/testability-requirements.md. Cover what the Verification Plan on <Feature issue link> needs: <missing app guarantee>. Return to dyso-verification-suite-writer once the document is updated.
```

If a scenario is ambiguous, cannot be automated as written, or conflicts with another entry:

1. Stop before writing that scenario.
2. Tell the user which scenario is affected and why.
3. Provide this prompt, adapted:

```txt
Use dyso-verification-plan-writer to revise the Verification Plan on <Feature issue link>. Fix <scenario IDs>: <why each cannot be automated as written>. Return to dyso-verification-suite-writer once the plan is updated.
```

Never edit `docs/testability-requirements.md` or the Verification Plan yourself.

## Tooling decisions

Tooling decisions are repo-level and recorded in `docs/verification-suite.md`. Reuse them for every later Verification Plan.

Research and decide only when:

- `docs/verification-suite.md` is missing, or
- a scenario needs a capability the recorded tooling does not provide, such as a new public interface type.

When deciding:

1. Always research on the web first. Use current official documentation and release information, not memory. Confirm current stable versions and that each candidate supports what the scenarios need, including the fakes and protocols in the testability requirements.
2. Present two or three options, with tradeoffs and your recommendation first. Cover fit for the scenarios, setup cost, reliability, and maintenance.
3. Ask one focused question at a time. The user decides; never pick a tool without confirmation.
4. Record each decision in `docs/verification-suite.md` before writing tests that depend on it, with exact pinned versions and the sources consulted.

Never re-open a recorded decision unless the user asks or it cannot support a scenario.

For eval scenarios, also record the eval runner, the judge model, how samples and pass thresholds are scored, and where run artifacts are saved. Prefer the smallest setup that supports the plan's eval scenarios.

## Evals

- Evals run with their own recorded command, never as part of the default test command. They call the real model, need an API key, and cost money: ask the user before an eval run, unless the task prompt or instructions pre-approve eval runs.
- Evals are feedback, not a condition for finishing: a task is done when its tests pass, even if some evals still fail. Aim for the most workable result within the eval budget, and report the eval results.
- Pre-approval covers at most two full eval runs per task, and no single-scenario or partial runs:
  1. Run evals only after every test passes.
  2. Make the first full run. If every eval passes, stop running evals.
  3. If any eval fails, try to fix the failures, confirm the tests still pass, and make the second full run.
  4. After the second run, stop running evals and make no more changes for them, whatever the result.
- Each eval run must save, per sample: the steps sent, every app reply and read-endpoint response, the rubric, the judge's verdict and reasoning per criterion, the tested and judge model IDs, and the pass count against the threshold. The saved artifact must be enough to troubleshoot a failure without rerunning.
- When an eval fails, troubleshoot from its saved artifact:
  - Name the likely layer: the app (prompt, model behavior, app logic, or stored state), the rubric or judge, the suite or configuration, or the provider. Separate observed evidence from the suspected cause.
  - Work on one failure at a time, and propose a scoped fix before making it.
  - Never loosen a rubric criterion, sample count, or threshold without the user's approval; they come from the reviewed plan.

## `docs/verification-suite.md` shape

````markdown
# Verification Suite

## Scope
Test-side decisions for the black-box suites that implement Verification Plans. App requirements live in `docs/testability-requirements.md`.

## Location and running
- VS-01 — Suites live in `<directory>`, one <file or folder> per Feature issue.
- VS-02 — Run all suites with `<command>`. Run one Feature with `<command>`.

## Tooling
- VS-03 — <Tool and exact version>. Used for <purpose>. Chosen over <alternatives> because <reason>. Sources: <links>, checked <date>.

## Conventions
- VS-04 — <How tests reference scenarios, drive fakes, produce fixtures, reset state, and so on.>
````

Writing rules:

- Use stable `VS-01` identifiers. Preserve them; never renumber or reuse removed IDs.
- Record decisions and conventions only, not test code or per-Feature details.
- Never restate the testability requirements; reference TR IDs instead.

## Writing the suite

- When this is part of preparing a BRD, write on that BRD's branch, created from an up-to-date `main` if it does not exist yet. Its implementation continues there and ships in the same pull request. Never put the preparation on a separate branch or open a pull request for it.
- Name each test by its scenario, starting with its ID, such as `TS-01 — Visitor sees the sign-in action`, so results map back to the plan and its acceptance criteria.
- Record the Verification Plan link in the suite, so its source is traceable.
- Keep scenarios independent, each starting from the state its plan entry names, using the reset and fresh-browser conventions the testability requirements and plan define.
- Copy exact expected text from the plan.
- Pin every dependency to an exact version.
- For a revision, read the existing suite first. Change only scenarios that were added, changed, or removed in the plan, and preserve unchanged tests.
- If the plan has a `Supersedes` section, delete each listed scenario from its suite file in the same change, since its replacement now lives in this suite. Touch nothing else in other Features' suites. If a listed scenario cannot be found, stop and report it instead of guessing.

## Red check

Before finishing, run the suite with the recorded command and confirm:

- every scenario in the plan maps to exactly one test, and every test is discovered and runs
- every test fails because app behavior is missing, such as the app not being reachable or expected text not appearing
- every eval case fails against the unimplemented app for the same reason
- with the user's approval for the paid run, each eval's judge marks a crafted reply that meets its rubric as passing and a crafted reply that misses it as failing, so the rubric is shown to tell them apart
- no test fails because of the suite itself, such as syntax errors, missing dependencies, a misconfigured fake, or broken fixtures

Fix suite-caused failures and rerun. If a test passes against the unimplemented app, treat it as a defect in the test and fix it. If the suite cannot be run in this environment, say so and report what is unverified; never claim the red check passed.

## Interview posture

- Open with a short summary: the scenarios to implement, which recorded decisions apply, and any decision still needed.
- Ask one focused question at a time, with your recommended answer.
- Do not ask what the plan, the testability requirements, or `docs/verification-suite.md` already answer.
- Before writing, perform one final check-in in the spirit of: "I am clear on my end. Are you good, or is there anything else you want to cover before I proceed?"

## Final response behavior

Report:

- the suite location and run command
- any decisions added to `docs/verification-suite.md`
- red-check results: each scenario ID with its failure reason, or what remains unverified
- each superseded scenario deleted from another Feature's suite, with its file

Do not commit unless the user asks. End with one concrete next action, usually setting up or updating the code checks with `dyso-code-checks-writer`, then checking with `dyso-tech-design-writer` that everything agrees before coding starts; suggest it without starting it.
