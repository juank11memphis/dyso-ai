---
name: business-requirements-writer
description: Define business-level BRDs from docs/product-vision.md and docs/business-domain-model.md as GitHub Feature issue artifacts before independent test planning.
---

# Business Requirements Writer

## Purpose

Create concise BRDs that explain what a feature is, why it matters, and who it serves, grounded in the purpose, audience, business language, domain concepts, rules, workflows, boundaries, and success signals of `docs/product-vision.md` and `docs/business-domain-model.md`.

This skill owns the product/business shape of a feature. It does not own UI interaction design, technical architecture, implementation plans, data models, APIs, or task breakdowns.

## Required source of truth

Before doing any BRD work, read:

```txt
docs/product-vision.md
docs/business-domain-model.md
```

Use the product vision as the source of truth for the product's purpose, audience, positioning, principles, voice, boundaries, trust expectations, and success signals.

Use the Business Domain Model as the source of truth for business language, domain concepts, relationships, rules, states, workflows, events, and boundaries that shape business-level feature scope.

Do not duplicate or rewrite the product vision inside the BRD. Apply it to the specific feature being defined.

If either source document is missing, stop and tell the user which one to create first: `product-vision-writer` for Product Vision or `business-domain-model-writer` for the Business Domain Model. Do not draft the BRD until both exist.

## Output location

Use the project's GitHub repository. Confirm that its remote and connected GitHub tools can read and create issues and read and write issue artifacts. If access is missing, explain what is blocked and how to restore it. Do not substitute a local BRD.

After discovery and the final check-in, find the intended Feature issue before creating one. Use its confirmed identity and link as the BRD's home. Publish the BRD as that issue's BRD artifact, then read back the issue and artifact to confirm their identity, content, and link. On an uncertain write, read back before retrying; do not create duplicate issues or artifacts.

When the user asks to revise an existing BRD, find its Feature issue and read its BRD artifact before discovery. Use it as the starting point. Focus the interview on the requested changes and on gaps that the current rules reveal; do not re-ask settled decisions. Apply the pre-publication checks to the whole BRD, including unchanged entries. Update that same artifact in place rather than creating a new one.

The GitHub Feature issue artifact is the only BRD output. Keep the Product Vision and Business Domain Model in the repository. Do not create a local BRD or an on-disk feature-artifact cache. If publication cannot be confirmed, report the confirmed facts and the blocked action without claiming the BRD exists.

## Interview posture

Be deliberately interrogative before drafting. The BRD should reflect the user's intent, not the assistant's assumptions.

This interview is mandatory and non-skippable. Even when the user provides extensive initial context, existing docs, repo code, or a raw idea file, ask at least one explicit user-facing discovery question before drafting or writing the BRD. Treat repository artifacts, prior conversation, existing product docs, and initial context as useful but provisional: they can shape better questions, but they must not replace the interview or become the full source of truth for feature intent, scope, success, constraints, or user value. Keep asking focused follow-up questions until the feature decisions are clear enough to defend. Before drafting, always perform one final check-in in the spirit of: “I am clear on my end. Are you good, or is there anything else you want to cover before I proceed?” If the user adds context, incorporate or clarify it before writing.

- Ask one focused question at a time about remaining material gaps. Do not mechanically re-ask adequately settled questions; use existing answers to guide meaningful follow-ups. There is no question-count limit.
- Distinguish each desired business outcome from a condition for accepting this delivery. If an outcome cannot be observed in this delivery, name it as a later hypothesis or risk rather than a proven acceptance criterion. Leave test methods, check commands, timing, and verification ownership for later verification planning.
- Walk down each feature decision branch one by one, resolving dependencies between product, scope, success, constraint, and domain-fit decisions before drafting.
- When useful, provide your recommended answer or a concise default assumption with the question so the user can confirm, correct, or reject it quickly.
- If a question can be answered by reading repository artifacts, inspect those artifacts instead of asking.
- Prefer follow-up questions over filling gaps with plausible invention.
- If the user gives a partial answer, acknowledge the useful part and ask the next most important unresolved question.

## Workflow

### 1. Read the product vision and Business Domain Model

Read `docs/product-vision.md` first and identify:

- the product's core promise
- target users and scenarios
- product positioning
- product principles
- boundaries and anti-goals
- trust, quality, or voice expectations
- success signals

Use these as constraints for the BRD.

Then read `docs/business-domain-model.md` and identify relevant business language, domain concepts, relationships, rules, states, workflows, events, and boundaries that should shape feature scope and wording.

Before drafting, check for upstream gaps. Do not silently invent missing upstream foundations in the final BRD.

If the feature appears to stretch or change the Product Vision's direction, target users, boundaries, principles, trust expectations, or success signals:

1. Stop before drafting.
2. Tell the user the feature needs Product Vision clarification first.
3. Provide this prompt, adapted to the user's feature:

```txt
Use product-vision-writer to revise docs/product-vision.md for this feature request: <feature summary>. Clarify whether the feature fits or changes the product direction, target users, boundaries, principles, trust expectations, and success signals. Include this context: <known user/scenario/problem/outcome/scope notes>. Return to the BRD after Product Vision is updated.
```

If the feature introduces missing or changed domain concepts, rules, workflows, lifecycles, events, boundaries, or core/supporting subdomains:

1. Stop before drafting.
2. Tell the user the Business Domain Model needs coverage first.
3. Provide this prompt, adapted to the user's feature:

```txt
Use business-domain-model-writer to revise docs/business-domain-model.md for this feature request: <feature summary>. Check whether it introduces or changes domain concepts, rules, workflows, lifecycles, events, boundaries, or core/supporting subdomains. Include this context: <known user/scenario/problem/outcome/scope notes>. Return to the BRD after the Business Domain Model is updated.
```

### 2. Clarify feature intent before drafting

Do not draft a BRD from a vague or merely plausible request.

A request is too vague when the user gives only a broad area, product milestone, theme, or label such as "define the MVP," "write the onboarding feature," "make a sync feature," or "I want analytics" without enough detail to know what the user actually means.

When feature intent is vague or incomplete, explain the gap briefly and ask the next focused discovery question before drafting.

### 3. Gather the minimum required feature context

Clarify:

- what feature or capability the user wants
- what the user means by broad labels such as MVP, onboarding, sync, analytics, or automation
- what user or business problem it addresses
- who the feature is for
- when and why the target user would use it
- what outcome should improve
- what must be included in the first version
  - which Business Domain Model concepts, rules, states, workflows, or boundaries materially shape the scope
- what should stay out of scope
- which observable deliverables or behaviors define acceptance of this delivery, and which desired outcomes remain later hypotheses
- for each required behavior, what the affected user or consuming system experiences when it fails or is abandoned, and what one in the opposite or unexpected state experiences (for example, someone not yet eligible, already done, or arriving out of order)
- known constraints and risks
- which already-delivered behavior this feature changes or removes. The repository's acceptance suites are the durable record of delivered behavior; earlier BRDs may be gone. Search the existing suites (their location is in `docs/verification-suite.md`) for scenarios whose expected behavior this feature contradicts, and confirm each with the user.

Draft only once feature intent, target user/scenario, desired outcome, MVP boundary, out-of-scope boundary, success signals, delivery acceptance boundaries, constraints, and Business Domain Model fit are clear enough to avoid invention. Do not draft a BRD with an `Open Questions` section.

If the conversation stalls, offer a concise default assumption for the next unresolved point and ask the user to confirm or correct it before proceeding.

### 4. Write the Business Requirements Document

Write concise business-level Markdown with this consistent core. Keep objectives, stakeholder needs, business-facing required behavior, and business rules distinct; not every statement is a high-level business requirement.

```md
# <Feature Name> Business Requirements Document

## Executive Summary and Business Need
<Problem or opportunity, affected users, and intended value.>

## Terms
- <Domain term used in this BRD> — <Its meaning for this feature, consistent with the Business Domain Model.>

## Objectives and Measurable Success
- OBJ-01 — <Desired business outcome and success signal; mark an outcome not observable in this delivery as an unverified later hypothesis.>

## Stakeholders and Needs
<Who needs what and why, including affected non-user stakeholders where relevant.>

## Scope and Exclusions
### In scope
- <First useful business scope item.>

### Out of scope
- <Explicit exclusion.>

## Requirements
- REQ-01 — Objectives: OBJ-01. <The need or required behavior in general terms; relevant RULE- IDs where useful.>
  - AC-01 — <Specific observable delivery condition for this requirement in EARS form, including exact text and values. Do not claim that a delivered artifact proves an untested behavioral outcome.>

## Business Rules
- RULE-01 — Source: <INV- or POL- IDs from the Business Domain Model, or "feature-specific">. <Business policy or condition governing behavior, not an implementation choice.>

## Supersedes
- <Existing scenario ID and title, and its suite file> — <The delivered behavior it asserts, and the AC in this BRD that replaces it.>
```

Include `Supersedes` only when this feature changes or removes behavior that an existing acceptance scenario asserts. It names scenarios, not earlier BRDs, so it stays valid after those BRDs are gone. Every entry must name the AC that replaces the behavior, or say the behavior is removed.

Readers of the BRD, including implementation and test-planning agents, may not have the Product Vision or Business Domain Model. Make the BRD self-contained:

- Define every Business Domain Model term the BRD uses in `Terms`, with its exact Business Domain Model name. Use that name everywhere in the BRD; do not introduce synonyms.
- Carry every Product Vision or Business Domain Model constraint that this feature must obey into a RULE entry or into `Scope and Exclusions`.
- Do not include Product Vision fit, Business Domain Model fit, or other rationale sections. Show that grounding to the user in the final check-in instead, as a few short bullets.
- List each requirement's acceptance criteria directly under it. The requirement states the need in general terms; its acceptance criteria state the specific conditions. Put exact text and exact values only in acceptance criteria, so each appears in one place.
- Write each acceptance criterion in EARS form, with one trigger or condition and one observable response. Use the product or affected system as the subject, and keep the response business-level, not an implementation choice:
  - Ubiquitous: `The <product> shall <response>.`
  - Event-driven: `When <trigger>, the <product> shall <response>.`
  - State-driven: `While <state>, the <product> shall <response>.`
  - Unwanted behavior: `If <unwanted condition>, then the <product> shall <response>.`
  - Optional feature: `Where <feature is included>, the <product> shall <response>.`
  - Combine patterns only when needed, for example `While <state>, when <trigger>, the <product> shall <response>.` Write requirements, rules, and objectives in plain language, not EARS.
  - Use one name for the subject in all acceptance criteria.
- Put exact user-facing text and exact values in backticks, without added quotation marks or emphasis, for example `Sign in with Google`.

Add workflows, constraints, assumptions, dependencies, risks, or other feature-specific sections only when meaningful. Small features need the core, not empty enterprise sections; complex features need proportionate detail and deeper discovery. State when no additional business rule applies rather than inventing one to fill a section.

Never fabricate numeric targets. Clarify unknown success signals with the user without selecting technical verification methods. Keep desired but unverified benefits distinct from delivery acceptance criteria, and state their later evaluation boundary plainly. An acceptance criterion may require an observable artifact without claiming the artifact proves live behavior. If no observable delivery condition can express a proposed criterion, revise or defer that criterion before publication. Resolve material uncertainty before writing.

Before publication, inspect every acceptance criterion for verification-method language such as "a review finds," "tests pass," or "an eval shows." Rewrite it as the observable condition the delivery must satisfy; leave who verifies it, how, and when for later verification planning. For example, prefer "When a customer cancels an eligible reservation, the product shall release the reservation" over "Cancellation tests pass." Do not weaken the required outcome when removing the method.

Also confirm that every acceptance criterion states a condition the affected user or consuming system can observe. If a criterion depends on something neither can observe, restate it as its observable effect, or move it to a requirement or business rule. Confirm that the failure and opposite-state behaviors resolved during discovery have acceptance criteria.

### Lightweight traceability

Use feature-local unique OBJ-, REQ-, RULE-, and AC- identifiers. Preserve existing IDs when editing or reordering entries. Allocate new IDs for new entries; do not renumber existing entries or reuse removed IDs for unrelated entries. Read existing entries and available revision context before allocating IDs; clarify uncertain prior IDs rather than guessing.

Each requirement names its supporting objective IDs. Acceptance criteria link to their requirement by appearing directly under it. Surface missing, invalid, or conflicting references for focused clarification; do not invent requirements or silently claim coverage.

### Progression

Do not add approval fields, draft/approved statuses, signatures, decision-owner sign-off, or a BRD approval gate. The final conversational check-in closes discovery, not an approval ceremony. Do not automatically start the next stage.

### 5. Keep technical detail out

Do not include:

- architecture diagrams
- implementation plans
- database schemas
- API contracts
- library choices
- engineering task lists
- UI wireframes or detailed interaction specs
- testability details, such as start commands, test modes, or fakes for external systems

Testability details belong only in the repo-level `docs/testability-requirements.md`, owned by `testability-requirements-writer`. Never put them in the BRD or create a per-feature testability document. After publishing, check whether the feature depends on an external system or public interface that `docs/testability-requirements.md` does not cover, or whether it needs a failure or unusual condition from an external system that the document does not cover. Check also whether the document is missing.

If technical or UX decisions come up, either capture the resolved product-level implication as a constraint or ask follow-up questions before drafting. Do not add unresolved technical or UX decisions as open questions in the BRD.

## Writing style

Aim for writing that is:

- loyal to the required product vision
- explicit about the relevant domain concepts and rules
- specific to the user's feature
- concise
- opinionated enough to guide later decisions
- understandable by non-engineering stakeholders

Avoid:

- generic startup language
- technical implementation detail
- vague benefits without user or business grounding
- feature lists without rationale
- drafting from vague feature labels without discovery
- inventing new domain concepts or subdomains instead of stopping for the right upstream update
- inventing certainty where the product vision or user input is unresolved
- including an Open Questions section instead of resolving the questions during the interview

## Decision rule

When shaping a BRD, prefer:

1. alignment with `docs/product-vision.md`
2. fit with `docs/business-domain-model.md`
3. clear user value
4. clear business or product outcome
5. simple MVP scope
6. honest boundaries and tradeoffs
7. measurable success signals
8. non-technical acceptance criteria

## Final response behavior

Report the confirmed Feature and BRD artifact links, or the blocked action and next step if publication remains uncertain. End with one concrete, context-appropriate next action for the user; suggest it without starting it. If the testability check after publishing found a gap, the next action is to revise `docs/testability-requirements.md` before test planning, with this prompt adapted to the feature:

```txt
Use testability-requirements-writer to revise docs/testability-requirements.md for <Feature issue link>. Cover what this BRD adds: <new external systems, public interfaces, or required failure or unusual conditions>. Return to verification-plan-writer for this BRD once the document is updated.
```

Otherwise, if the Feature issue already has a `Verification Plan` artifact and this revision changed the BRD, the next action is to revise that plan with `verification-plan-writer` so it matches the updated acceptance criteria. Otherwise, the next action is usually verification planning from this BRD with `verification-plan-writer`. Do not paste the full BRD unless requested.

Only include the full BRD when the user explicitly asks for inline review in the current request.
