---
name: dyso-testability-requirements-writer
description: Create or update the repo-level docs/testability-requirements.md, which states what the app must provide so black-box tests can reach it from outside (start command, test mode, fakes for external systems, public interfaces, state reset), covering every BRD in the repository.
---

# Testability Requirements Writer

## Purpose

Create or update `docs/testability-requirements.md`, the single repo-level document that states what the app must provide so black-box tests can start it, reach it, and control its external dependencies from outside.

It is a requirements document for the app, not a test plan and not an environment configuration. Implementation agents read it alongside BRDs and must satisfy it. Test planning reads it to write runnable scenarios.

This skill owns only this document. It does not own test plans, test scenarios, test code, BRDs, or app design.

## One document per repository

- There is exactly one `docs/testability-requirements.md` per repository. Never create a per-feature or per-BRD testability document.
- It must cover every external system and public interface that any BRD in the repository depends on, so tests for any feature can rely on it.
- When a BRD introduces a new external system or public interface, revise this document in place. A later feature may reuse what was added.

## Required sources

Before doing any work, read:

- `docs/business-domain-model.md`, for external domains and boundaries.
- Every Feature issue's BRD artifact in the project's GitHub repository. Confirm that the remote and connected GitHub tools can read issues and issue artifacts; if access is missing, explain what is blocked and stop. If there are many Feature issues, confirm with the user which ones are in scope before reading them all.
- The existing `docs/testability-requirements.md`, if present.
- `docs/architecture.md`, for the external systems the app uses and the protocol or API it reaches each one through.

If the Business Domain Model is missing, stop and tell the user to create it with `dyso-business-domain-model-writer`. If no BRD exists yet, stop and tell the user to define one with `dyso-business-requirements-writer`.

From the BRDs, identify:

- each external system a feature depends on, such as a sign-in provider, payment provider, or third-party API
- each public interface tests must reach: a UI, an API, a CLI, files, or messages a consuming system receives
- each failure or unusual condition an acceptance criterion requires from an external system, such as a cancelled or failed sign-in, or a user with missing profile data
- state that tests must be able to start from or reset, such as a first-time versus returning user

Which external system, provider and API the app uses, and whether work finishes inside a request or later, are design decisions recorded in `docs/architecture.md`. Write fakes and timing rules for what it records; never choose them yourself. If a BRD needs an external system, or a decision about one, that `docs/architecture.md` does not record, stop and tell the user to design that feature first with `dyso-tech-design-writer`.

## Visibility boundary

Implementation agents and harnesses under test can read this document. Keep it free of anything that would leak hidden tests or steer the app's design.

It must not contain:

- test scenarios, test steps, assertions, or which acceptance criteria are checked
- specific test fixtures, such as named test users or exact data values the hidden tests use; describe what a fake must be able to supply instead
- app architecture, frameworks, libraries, file layout, data models, or module names
- selectors or test IDs; black-box tests find elements by visible text and role from the BRD
- business behavior; that belongs in BRDs
- references to specific features, BRDs, issues, or acceptance criteria

It must contain only what a test needs from the app's outside. BRDs are inputs for finding which external systems, interfaces, and conditions to cover, but the document states generic rules per system and interface, so it stays valid as features are added, changed, or removed.

## Use existing tools

A fake is an existing tool that stands in for an external system during tests, such as an OAuth/OIDC test server for a sign-in provider or a database container. Use only the term "fake" in this skill's output; do not also call it a mock, stub, or emulator.

Never require the app or the test side to build a custom fake or test framework when an established tool exists. For each external system, name an existing fake. If no established tool fits, say so to the user and ask before specifying a custom one.

For each fake, require:

- the exact tool and a pinned version, so every harness and every experiment run uses the same fake
- the exact command that starts it, and where it is reachable
- how the app must accept it in test mode
- each condition it must be able to produce, such as success, cancellation, failure, or missing data

Keep fakes outside the app. The app must accept a fake through configuration in test mode; it must not contain fake behavior of its own.

## AI models, evals, and state reads

- For an AI model, require a fake as the test-mode default, so deterministic tests get predictable replies and failures. Also require a test-mode switch to the real provider, with the key and model ID from environment variables, that changes nothing else; evals use it.
- When outcomes depend on what a model says or decides, require a test-mode programmatic interface, such as an HTTP API, that goes through the same behavior, rules, and state as the user-facing interface, so evals can reach the app without driving it.
- When tests must check stored state, require a test-mode read endpoint that returns a view, not a storage shape, so it does not steer the app's data model:
  - a model-generated plain-language summary of the stored state when tests check its meaning, generated only from that stored state
  - a plain, non-generated rendering of everything stored, including data stored alongside it, when tests check for leaks or exclusions
- For a time-based condition, such as an idle timeout, require a test-mode endpoint that makes the app treat that time as passed for one subject. Never require a shorter configured duration.

## Code inspection boundary

These are requirements the app must meet, not a description of the current app. Do not derive them from existing code.

If an app already exists and the user asks for an alignment check, first draft from the BRDs, then inspect code narrowly to report where the app does not yet meet a requirement. Do not change requirements to fit the code.

## Interview posture

Be assistant-led. From the BRDs and the Business Domain Model, propose a first pass and ask the user to correct it.

- This review is mandatory. Ask at least one explicit user-facing question before writing.
- Ask one focused question at a time, with your recommended answer or default assumption so the user can confirm or correct it.
- Do not ask questions that the BRDs or the existing document already answer.
- Resolve every external system's fake, every required failure condition, the start command, test mode, and state reset before writing. Do not write a document with open questions.
- Before writing, perform one final check-in in the spirit of: "I am clear on my end. Are you good, or is there anything else you want to cover before I proceed?"

For a new document, open with a short first-pass read, for example:

```markdown
I'll take a first pass from the BRDs and ask you to correct it.

My read is:
- Public interfaces: <interfaces>
- External systems: <system> → <proposed existing fake>
- Required conditions: <failure or unusual conditions from acceptance criteria>

First question: <one focused question about the highest-risk choice>
```

For a revision, read the existing document first and use it as the starting point. State what the new or changed BRD adds, such as a new external system, interface, or failure condition, and ask about that only. Do not re-ask settled decisions. Apply the rules to the whole document, including unchanged entries, and preserve existing IDs.

## Document shape

Write `docs/testability-requirements.md` with these sections, in this order. If a section does not apply yet, say so briefly under its heading.

```markdown
# Testability Requirements

## Scope
<What this document covers, and that it applies to every feature in the repository.>

## Starting the App
- TR-01 — <The command that starts the app in test mode.>
- TR-02 — <Where the started app is reachable.>
- TR-03 — <How a test knows the app is ready.>

## Test Mode
- TR-04 — <How test mode is enabled.>
- TR-05 — <That test mode changes nothing except the substitutions listed in this document.>

## External Systems
### <External system name>
- TR-06 — <The fake: exact tool and pinned version.>
- TR-07 — <How the fake is started and where it is reachable.>
- TR-08 — <How the app must accept the fake in test mode.>
- TR-09 — <One condition the fake must be able to produce, such as a failed sign-in.>

## Public Interfaces
- TR-10 — <One interface tests reach, such as the UI base URL.>

## State and Isolation
- TR-11 — <How tests get a clean or known starting state.>
- TR-12 — <How state is reset between tests.>
```

### Writing rules

- State every requirement with "must", "must not", or "never".
- Write one requirement per TR entry, so a test plan can cite exactly what it relies on. An external system usually needs several entries.
- Give each requirement a stable `TR-01` identifier so test plans can cite it. IDs are unique across the whole document, not per section, so a new entry takes the next unused number wherever it goes. Preserve existing IDs when editing or reordering; never renumber or reuse removed IDs.
- Put exact commands, URLs, ports, and variable names in backticks.
- Name each external system the way the BRDs do.
- Keep the document as short as the repository allows, usually one page.

## Save the document

Write the document to:

```txt
docs/testability-requirements.md
```

Create the `docs/` directory if needed. If the file already exists, read it before revising and treat the request as a revision.

When this is part of preparing a BRD, write on that BRD's branch, created from an up-to-date `main` if it does not exist yet. Its implementation continues there and ships in the same pull request. Never put the preparation on a separate branch or open a pull request for it.

## Final response behavior

After writing the file, name the path, then briefly list what changed in bullets. End with one concrete, context-appropriate next action for the user; suggest it without starting it. If a revision changed or removed TR entries, check each Feature issue's `Verification Plan` artifact for scenarios that cite them; when any do, the next action is to revise those plans with `dyso-verification-plan-writer`, naming the affected Feature issues. Otherwise, the next action is usually verification planning with `dyso-verification-plan-writer` for the BRD that prompted the change. Do not paste the full document unless requested.
