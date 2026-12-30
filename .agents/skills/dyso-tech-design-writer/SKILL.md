---
name: dyso-tech-design-writer
description: Settle a project's architecture and technology with the user, in an interview, and apply them when coding. Keeps the repo-level docs/architecture.md (where the app is deployed, code layout, logging and error handling, resiliency, architecture decisions, modules and technology) and one Tech Design per BRD (its decisions, cross-module flows, the rules worth a unit test, and a checklist of every file to create, change, refactor or delete, naming each unit of code with its kind from the code layout), published as a Tech Design artifact on the BRD's GitHub Feature issue. Use after a BRD is written, to design the feature; to change a repo-level architecture or technology decision; to check that a design, its Verification Plan, suite and testability requirements agree before coding starts; and before any coding task that writes or changes application code, to follow docs/architecture.md (and, for a BRD, its Tech Design) and to ask the user when a needed decision is missing.
---

# Tech Design Writer

## Purpose

Settle a feature's architecture and technology with the user before it is built, so the implementer starts from the decisions that are hard to change later and a checklist of every change to make, instead of inventing both while coding. The checklist is what the implementation is compared against.

The user makes these decisions. You prepare them: read the sources, propose, recommend, and ask. Never settle a decision the user has not confirmed.

This skill keeps two documents:

- **`docs/architecture.md`:** the repository's decisions that every feature and task follows: where the app is deployed, the module list, the code layout, how the app logs and handles errors, how it copes when something it depends on fails, architecture decisions, and the technology in use. It is short and read in full before every design and every coding task.
- **The Tech Design** of one BRD: a GitHub issue artifact on the BRD's Feature issue, holding this feature's decisions and its checklist.

This skill does not own:

- **Business rules and language:** `docs/business-domain-model.md` and the BRD. Cite their IDs and terms; do not restate them.
- **Tests:** the Verification Plan, the verification suite and `docs/testability-requirements.md`. This skill checks designs against them but never edits them.
- **How a technology is used,** such as coding conventions or configuration: the docs and skills for that topic.

## How to ask

These rules hold for every message to the user in every mode. The user must be able to read a question and answer it in seconds.

- **One question per message,** highest impact first. Never bundle two decisions into one question.
- **TLDR always.** A question takes 60 words at most, plus one short line per item when the user approves a list. Plain words, short lines, one short sentence per option. If the user wants more, they ask.
- **Send the question and nothing else:** no status, no summary of what you read, no list of what is still open, no "to confirm later". Something that needs the user's answer is its own question, when its turn comes. Something that does not stays out.
- **Two options for every decision, then your pick:**
  - **Simple:** the simplest option that fully meets the BRD, or the need at hand when there is no BRD.
  - **Advanced:** an option that also meets it and prepares for where the product is heading. Name the future need and where it comes from, such as the Product Vision or a later BRD. Never invent one.

Use this format:

```markdown
**<The question, in one line>**

1. **Simple: <option>.** <What you give up, in a few words.>
2. **Advanced: <option>.** <The future need it serves and what it costs now, in a few words.>

**My pick: <1 or 2>,** because <a few words>.
```

For example:

```markdown
**A customer cancels an order. When do we send the email?**

1. **Simple: in the same request.** The customer waits for it, and a failed email is lost.
2. **Advanced: in the background.** Ready for the reminders in the vision. One more thing to run.

**My pick: 1,** because it is one short email.
```

- Both options must fully meet the BRD. If only one does, or nothing in the sources points to a future need, give that one option and say so in one line.
- Pick the one you would really choose. Do not default to either.
- A question about a fact only the user knows, such as the budget, needs no options: ask it in one line.
- If the user asks for other options or more detail, answer that, still short, then ask again.

## When designing a BRD

Use this mode when the user asks to design a feature, or a BRD has no Tech Design yet.

### Required sources

Read:

- The BRD artifact on the Feature issue the user names.
- `docs/business-domain-model.md`.
- `docs/architecture.md`, if present. Its decisions are settled; do not re-ask them. If it has no `Deployment` section, settle that first (see "Settling the deployment"), then, if it has no `Code layout` section, the layout (see "Setting the code layout"). If it has no `Logging and errors` or `Resiliency` section, settle each during the interview (see their sections).
- The existing Tech Design artifact on that Feature issue, if present.
- `docs/product-vision.md`, if present, for where the product is heading.
- The existing code: manifests and config (such as the package manifest, build and compiler settings, and container files), the module folders, the composition root and the entrypoints, to see what technology, modules and units of code already exist. Then read the files this feature will touch, enough to name each file to create, change, refactor or delete. Do not read code the feature does not touch.

If the BRD is missing, stop and tell the user to define it with `dyso-business-requirements-writer`. If `docs/business-domain-model.md` is missing, stop and tell the user to create it with `dyso-business-domain-model-writer`: it holds the business language and areas the design builds on.

Never edit the domain model or the BRD. When the sources or the interview show a business gap or contradiction in either, such as a concept two subdomains both claim or a rule the design needs but neither states, name it and stop: the user fixes it with `dyso-business-domain-model-writer` or `dyso-business-requirements-writer`, then the design continues from the fixed source.

### The interview

The interview is mandatory: ask at least one explicit question before writing, even when the sources seem to settle everything. It runs in three passes, in this order.

**1. Architecture first.** Settle the decisions that are expensive to change once code exists, within the limits in `Deployment` and without naming any other technology yet:

- **Module boundaries:** which modules this feature creates or changes, cut the way the `Code layout` says (by default, one module per business area in `docs/business-domain-model.md`), which module owns each concept the BRD introduces, and which modules each one may call.
- **Cross-module flows:** how modules reach each other when an action spans several of them, and which unit of code holds the order of the steps, such as "cancel the orders, then close the account". Unless `docs/architecture.md` already says where such steps live, ask, and record the answer there as a decision. Recommend one unit, of the kind the `Code layout` gives this job, not the page, route or job that starts the action: steps written there get copied by the next one that needs them. Name that unit for every flow in the design.
- **Where work happens:** inside the request or in the background, what happens when it fails halfway, and what happens when it runs twice, such as a retried step, a resent webhook or a double click. Name each place that can repeat, and how it stays correct, or that a repeat is harmless.
- **External systems:** which module talks to each one, and what the rest of the app sees of it.
- **When an external system is slow or down:** for each one this feature uses, what the app does: fail the action, continue without it, or finish the work later. Ask one question per system, such as "The payment provider is down. What happens?", unless `Resiliency` already answers it. What the user sees is a product decision: take it from the BRD, and treat it as a business gap if the BRD does not say.
- **Consistency:** which data must change together, which can be eventually consistent, and which records two actions can change at the same time. Name each such record, and how a change is kept from overwriting another, or that it cannot happen.

**2. Then technology.** Only after the architecture is settled, choose the technology it needs that `docs/architecture.md` does not record yet, such as a background job runner because work moved out of the request, or how to reach a new external system. Each choice serves an architecture decision; never let a library shape the architecture.

**3. Last, the rules to unit test.** Propose the short list of this feature's rules that deserve a unit test, following "Which rules to test" in the `dyso-unit-test-writer` skill, each with its reason in a few words. Ask the user to approve or change the list as a whole, as one question without options. If `docs/architecture.md` records no unit test runner or mutation testing tool and the list is not empty, settle them as technology choices.

Running the interview, with every question in the format of "How to ask":

- Open with one line, such as "About 10 short questions, one at a time.", and the first question right below it. Keep your list of open decisions to yourself.
- Propose the modules, new or changed, as one question without options when their turn comes: one short line per module, then "OK?".
- Treat each refactor as a decision: what changes in existing code, why this feature needs it, and the cost of not doing it. List only refactors the user agrees to.
- Do not ask what the sources already settle, or about names and details: propose those in the draft.
- Resolve every decision before writing. Do not write a document with open questions.
- Once every decision is settled, check the design as in "Checking the design against the tests", and resolve each conflict with the user.
- Before writing, check in once in the spirit of: "I am clear on my end. Is there anything else you want to cover before I write it?"
- After publishing a new Tech Design, get it reviewed once, as the `dyso-design-reviewer` skill describes, and settle each of its problems with the user before your final response. A revision gets no review of its own.

For a revision, start from the existing Tech Design. State what changed in the BRD, `docs/architecture.md` or the code since it was written, and ask about that only.

### Repo-level or feature-level

For every decision, ask: must future features follow it too?

- **Yes:** it goes in `docs/architecture.md`. Examples: how modules call each other, how background work runs, the database. Every technology choice is repo-level.
- **No:** it stays in this BRD's Tech Design.

Decisions build on the `Code layout` in `docs/architecture.md`: design with its kinds of code and its rules. If the user wants a decision that breaks them, say so instead of recording it: that is a change to the code layout, made as a repo-level decision. When a feature decision contradicts `docs/architecture.md`, do not record both: ask the user which wins, and change `docs/architecture.md` if the repository rule changes.

### Choosing technology

When you recommend a technology:

- Prefer what the project already uses over adding something new.
- Otherwise prefer the platform's built-in option when it is mature and widely used, then the ecosystem's most widely used, actively maintained library. Do not recommend writing something a standard library already does.
- Prefer one tool per job. Do not add a second library for something the stack already covers.
- When web or registry tools are available, check the current stable version before recommending it.

## Checking the design against the tests

The testability requirements, the Verification Plans and the verification suite say what the built app must satisfy. A design that contradicts them sends the implementer to a dead end. Check twice:

- **Before publishing a design,** against what already exists, including the suites of earlier features. The documents for this BRD may not exist yet: say so, and check the rest.
- **Before coding,** once this BRD's Verification Plan and suite are written and the code checks are up to date, or whenever the user asks whether a feature is ready to build. Read the published Tech Design, then check it against all of them.

Read `docs/testability-requirements.md`, `docs/verification-suite.md`, `docs/code-checks.md`, the Verification Plans on the Feature issues this design affects, and the suites with their fixtures, where the app's test data lives. Then check:

1. **Existing tests:** would any scenario fail if the design were built exactly as written? Follow the test data through the design, such as a test user without an email in a design that requires one. A scenario the BRD's `Supersedes` section retires does not count.
2. **Testability requirements:** does the design respect each one, and does each thing the design adds that tests must reach, such as an external system or work that finishes after a request, have one?
3. **This BRD's plan and suite,** when they exist: does every acceptance criterion have a scenario, and can the design satisfy each scenario? Do the plan and the suite match the current BRD and testability requirements?
4. **Code checks,** when `docs/code-checks.md` exists: does every rule in `docs/architecture.md` that code can break have a check or an entry under `Needs a reviewer`, and can the design be built as written without breaking a check?
5. **Code review:** does `docs/code-review.md` exist? If not, the fix is setting it up with `dyso-code-reviewer`.
6. **Independence:** does any scenario or testability requirement force an internal choice of this design, such as a data format only the app sees? Tests should accept any design that meets the BRD.

Report as a TLDR: **Ready** or **Not ready**, then one line per conflict: what contradicts what, and who fixes it.

- **The design is wrong:** fix it here, with the user.
- **A test document or the suite is wrong:** name the skill that owns it: `dyso-testability-requirements-writer`, `dyso-verification-plan-writer` or `dyso-verification-suite-writer`. Never edit them here, and never suggest weakening a test only to fit the design.
- **A code check is missing or wrong:** `dyso-code-checks-writer` fixes it.
- **The BRD is unclear:** the user fixes it with `dyso-business-requirements-writer`.

Do not publish a design that contradicts an existing test or testability requirement until the user decides which one changes. Run the check before coding again after any of these documents changes.

## Settling the deployment

Use this mode when `docs/architecture.md` has no `Deployment` section. Do it before any other decision: where the app runs decides what the architecture can rely on, such as long-lived processes, background work, local files and open database connections.

1. **Look for it in the repository:** deployment and CI config, container files, infrastructure code and the README. Show the user what you found and ask them to confirm it. A local development setup, such as a compose file, does not say where the app is deployed.
2. **Ask what is missing:**
   - Where the app will be deployed: the platform and, when its limits depend on it, the plan.
   - Where its data will live, and who operates it.
   - Which environments there will be besides local, such as preview or staging.
   - What constrains the choice, such as budget, region, expected traffic or a provider already in use.
3. **Work out what it means for the code.** Check the platform's current documentation for that plan, when web tools are available: how long a request may run, whether a process stays alive between requests, what can run in the background or on a schedule, whether files on disk survive, how many copies run at once, and how database connections are handled. Show the user the limits that matter for this product, one line each, and say which ones you could not verify.
4. **Write the `Deployment` section** of `docs/architecture.md` and review it with the user before using it.

If the user still wants to leave it open, record it as not decided, with the limits the code must respect to keep the likely options possible.

When the deployment changes later, name every decision in `docs/architecture.md` that relied on the old one and settle each again with the user.

## Setting the code layout

Use this mode when `docs/architecture.md` has no `Code layout` section: the first time this skill designs a feature or codes in a repository.

1. **Infer it from the code.** Read the source tree, a few entrypoints and the places that talk to external systems. Describe the layout the code follows: its kinds of code, where each lives, what each may import, and how external systems are reached. Show your read to the user and ask them to confirm or correct it. Existing code is often inconsistent: name what does not fit.
2. **If there is nothing to infer,** such as an empty repository or code with no consistent pattern, ask:

   > I couldn't tell how this repo organizes its code. How do you want it organized? You can describe it, name a pattern you like (for example layered, hexagonal or feature folders), or point me to a file that describes it.

   If the user points to a file, read it and turn it into this repository's rules.
3. **Write the `Code layout` section** of `docs/architecture.md` and review it with the user before using it. In a repository with code that does not follow it, also ask how that code is treated: left as it is, moved when a task changes it, or only new modules follow the layout. Record the answer in the section.

From then on, `docs/architecture.md` is the only source for the layout: never read the file the user pointed to again.

## Settling logging and errors

Use this mode when `docs/architecture.md` has no `Logging and errors` section. During a design, do it after the architecture decisions and before the rest of the technology.

1. **Look at what the code does today:** its logger, if any, what it logs, and where errors are caught.
2. **Settle these with the user, one at a time,** within the limits in `Deployment`:
   - **Logger and destination:** which logger, and where its output goes on the platform the app runs on. Never write your own logger.
   - **Where errors are handled:** which kind of code in the `Code layout` catches and logs them, and what the others do.
   - **Tracing a failure:** the ID that links every log of one request, job or message, where it is created, and how it reaches the code that logs.
3. **Propose the rest in the draft** instead of asking: the standard log fields and the values that must never be logged. Ask only when the product has a special need, such as a compliance rule.
4. **Write the `Logging and errors` section** and review it with the user. Record the logger under `Technology` too.

Size it to the product as it is now. Metrics, distributed tracing or a monitoring vendor belong in an advanced option, only when the sources point to that need.

## Settling resiliency

Use this mode when `docs/architecture.md` has no `Resiliency` section. During a design, do it right after logging and errors. It sets the defaults for every external system; what one feature does when a system is down belongs in its Tech Design.

1. **Look at what the code and its libraries do today:** timeouts, retries and fallbacks. Many client libraries already retry and time out by default: name those defaults, so the app does not retry on top of them.
2. **Settle the retry approach with the user,** within the limits in `Deployment`: where retries happen, such as the client library, one shared helper or background work, and how many attempts fit in the time a request may take.
3. **Propose the rest in the draft** instead of asking: the timeout for each kind of call, which failures count as temporary, and limits on calls that cost money.
4. **Write the `Resiliency` section** and review it with the user.

Size it to the product as it is now. Circuit breakers, queues or running in several regions belong in an advanced option, only when the sources point to that need.

## When changing a repo-level decision

Use this mode when the user wants to add or change an architecture or technology decision outside a feature, such as "cross-module calls go through events from now on" or "we are moving to another hosting platform". Interview the user about that decision only, as in "How to ask", then update `docs/architecture.md`. Name the existing code and Tech Designs that no longer follow it; do not change them unless asked.

## When coding

Use this mode before writing or changing application code, with or without a BRD.

**Ad-hoc work** is any coding outside the BRD pipeline, such as a bug fix, a refactor or a small change the user asks for directly. For ad-hoc work:

- Follow `docs/architecture.md` when it exists, as in step 1 below, and ask the user when the task needs a decision it does not cover (step 4).
- If `docs/architecture.md` is missing, follow the patterns of the existing code. Do not create it or start settling decisions unless the user asks.
- Run nothing the pipeline runs unless the user asks: no code checks, acceptance tests, unit tests, mutation testing or code review. The user decides what to run.

The rest of this section is for BRD work, except steps 1 and 4.

1. Read `docs/architecture.md` and follow it, including its `Code layout` and the checks it lists before finishing. Its layout, decisions and technology bind every task. If one blocks the task, stop and ask the user; never break it silently.
2. **If the task implements a BRD,** find the `Tech Design` artifact on its Feature issue. If it is missing, stop before writing code and tell the user to design the feature first with this skill. If the BRD artifact was updated after the timestamp in the design's `Sources`, tell the user the design may be stale and ask whether to revise it first.
3. **The Tech Design's `Checklist` is the plan.** Do every item, with the names the design uses, following its decisions and flows. Do not skip an item because the acceptance tests pass without it. Change files outside the checklist only when an item or an acceptance criterion cannot be done without it, and report each as an addition. Decide what the design leaves open, such as function signatures, yourself.
4. **If the task needs a decision `docs/architecture.md` does not cover,** or covers too vaguely to act on, stop before writing the code that depends on it and ask the user. Ask as in "How to ask". Examples: the task needs storage and none is recorded; it calls an external system the document doesn't list. After the user decides, update `docs/architecture.md` as part of the task, then continue. A small, widely used utility library in a category the stack already covers needs no question.

For BRD work, if `docs/architecture.md` is missing in a repository with code, infer the technology from the code, show the user your read, ask about gaps, settle the deployment, the code layout, logging and errors, and resiliency (see their sections), and create the document before continuing. In an empty repository, settle the deployment, the code layout, logging and errors, and resiliency, ask about the decisions the task needs, then create it.

When the code shows an item is wrong or the checklist is incomplete, such as a unit an acceptance criterion needs but the design lacks, or one that cannot work as drawn, make the smallest change that fits its decisions and continue. Never drop an item silently.

For BRD work, write the unit tests for the design's `Rules to unit test`, and no others, with the `dyso-unit-test-writer` skill.

For BRD work, if `docs/code-checks.md` exists, follow its `For the implementer` section: the work is done only when its checks and the acceptance tests both pass, with the checks run again after the last change.

When the task implements a BRD, it then gets one review and one round of changes, as the `dyso-code-reviewer` skill describes.

For BRD work, before finishing, go through the checklist item by item against your changes. In the final message, report every item as done or deviated; for each deviation, what the item said, what you did instead, and why. Then list each addition: a file you changed that no item names, and why. Do not edit the Tech Design during a coding task; the user decides whether to update it.

## Document shapes

Before writing either document, read its shape and rules:

- `docs/architecture.md`: `references/architecture-doc.md`.
- The Tech Design artifact: `references/tech-design-artifact.md`.

## Output location

Use the project's GitHub repository. Confirm that its remote and connected GitHub tools can read issues and read and write issue artifacts. If access is missing, explain what is blocked and how to restore it. Do not substitute a local file.

- Publish the design as an artifact named `Tech Design` on the same Feature issue as its BRD.
- Before publishing, check whether that issue already has a `Tech Design` artifact. If it does, update it in place; never create a second one.
- After publishing, read back the artifact to confirm its identity, content and link. On an uncertain write, read back before retrying; do not create duplicate artifacts.
- The artifact is the only copy of the Tech Design. Do not write it to disk.
- Write `docs/architecture.md` in the repository; create `docs/` if needed. If it exists, read it first and keep settled decisions.
- When this is part of preparing a BRD, write on that BRD's branch, created from an up-to-date `main` if it does not exist yet. Its implementation continues there and ships in the same pull request. Never put the preparation on a separate branch or open a pull request for it.

## Final response behavior

After a design, report the confirmed Tech Design artifact link, or the blocked action if publication remains uncertain, and the path of `docs/architecture.md` if it changed. Briefly list the decisions made and which went to `docs/architecture.md`. Do not paste the full documents unless asked.

Include the design review: each problem, and whether it was changed or kept. Include the result of the check against the tests: what the user must change in other documents because of this design, and which skill changes it.

End with one next action, suggested without starting it: revising `docs/testability-requirements.md` with `dyso-testability-requirements-writer` when the design added an external system or changed one it relies on; otherwise writing the Verification Plan with `dyso-verification-plan-writer`, or revising it if the BRD changed. Then name the stages that follow: `dyso-verification-suite-writer`, `dyso-code-checks-writer`, then the check before coding with this skill, then implementation.

After a check before coding, end with the first fix and its skill when not ready, or with implementation when ready.

In a coding task, mention changes to `docs/architecture.md` and include the checklist report: every item done or deviated, with each deviation and addition explained.
