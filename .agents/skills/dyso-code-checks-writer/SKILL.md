---
name: dyso-code-checks-writer
description: Turn the repository's architecture into deterministic code checks that run with one command, such as import rules between layers and modules, dropped errors, duplicated or unused code, and unsafe migrations. Chooses the tools for the project's stack with the user, proves that every check fails on a bad example, and records the rules in docs/code-checks.md. Use after a Tech Design and its verification suite are written and before coding; when docs/architecture.md changes; or when the same mistake keeps coming back and a check could stop it.
---

# Code Checks Writer

## Purpose

Catch every mistake a machine can catch with certainty, on every change, before anyone reviews the code. One command runs all checks. The implementer is done only when it passes, together with the acceptance tests.

A check gives the same answer every time for the same code. Anything that needs judgment is not a check: list it for a reviewer instead.

This skill owns the checks, their configuration and `docs/code-checks.md`. It does not own:

- **The architecture rules:** `docs/architecture.md`, kept by `dyso-tech-design-writer`. This skill enforces them and never adds, changes or loosens one.
- **Behavior:** the Verification Plan and the verification suite.
- **App code.** Never change it to make a check pass.

## Required sources

Read:

- `docs/architecture.md`: the code layout and its kinds of code, the modules and which ones each may call, logging and errors, resiliency, the decisions, the technology and the deployment limits.
- `docs/code-checks.md`, if present. Its decisions are settled; do not re-ask them.
- The manifests and the configuration of existing tools, such as the linter, formatter, type checker and continuous integration.
- The source tree, if code exists.

If `docs/architecture.md` is missing, or has no `Code layout` section, stop and tell the user to create it with `dyso-tech-design-writer`. If a rule is too vague to check, or the document does not say which modules each module may call, name it and tell the user to settle it there.

## Two modes

- **First setup,** when `docs/code-checks.md` is missing: choose the tools with the user, then write, prove and record the checks.
- **Update,** when it exists: compare it with `docs/architecture.md` and change only what differs, such as a new module, a new allowed call or a new kind of code. If nothing differs, say so in one line and stop.

## What to check

Go through every group. For each item, use a tool the project has, choose one, or list it for a reviewer. Skip an item only when it cannot happen in this stack.

**Architecture**, from `docs/architecture.md`:
- Each kind of code imports only what its row allows, including frameworks and external libraries.
- A module uses another only when the architecture allows that call, and only through the entry the layout defines.
  Modules are often connected without an import, such as by passing one module's functions or services to another where the app is wired. Find where that happens in this layout and check it there too.
- No import cycles.
- Every source file belongs to a kind of code in the layout. Code in an undefined place fails.
- App code never imports code that only test mode needs, except where the layout allows it.
- Anything else the layout or a decision limits to one place, such as reading settings or using the clock.

**Code:**
- Type checking at the language's strict level, with no untyped escape.
- Errors are never dropped silently, and an error that wraps another keeps its cause.
- Asynchronous work is always awaited or deliberately handed off.
- Every case of a closed set of values is handled.
- Logging goes only through the logger `Logging and errors` names. If that section is missing, tell the user to settle it with `dyso-tech-design-writer`.
- Log calls never pass a field that section says is never logged, matched by its exact name, such as `email` or `token`. A check sees names, not values, so also list this rule for a reviewer.
- Calls to external systems set the timeout `Resiliency` requires, and retries happen only in the place it names, where a tool can tell. Otherwise list them for a reviewer.
- Limits on file length, function length and complexity.
- Formatting.

**Waste:**
- Duplicated code.
- Unused files, exports and dependencies. Follow imports from every kind of file that can use a dependency, such as stylesheets, configuration and scripts, not only source code.

**Safety:**
- Secrets in the code.
- Dependencies with known serious vulnerabilities.
- Database migrations that delete or rewrite stored data without the user's approval, recorded in a protected file.
- Cascades and triggers, which make the database delete or change records on its own, without the same approval.

**Unit tests,** when the project has them, run as part of the same command. Mocking the project's own modules fails. Mutation testing is not a check: it needs judgment, and `dyso-unit-test-writer` runs it once per feature.

**The Tech Design's checklist:** a separate command that takes a design and the commit its implementation started from (`<base>` in `AGENTS.md`), and fails when a file the checklist names was not created, changed or deleted as it says. It is separate because it needs to know the feature; the other checks never do.

## Choosing tools

- Prefer, in this order: what the project already uses, the platform's own tool, then the ecosystem's most widely used and actively maintained one.
- Use as few tools as possible. Write a small script only when no maintained tool can do it.
- When web or registry tools are available, confirm that each tool is maintained and supports the project's versions.
- Every check must be deterministic and run without a network, a model or a running app. The vulnerability check needs the network: keep it in its own command.
- The command must stay fast enough to run after every change. Put the fastest checks first.

How to ask the user:

- One question per message, 60 words at most, in plain words. Send the question and nothing else: no status, no summary, no list of what is still open.
- For each decision, give a **simple** option that covers the need and an **advanced** one that also prepares for where the product is heading, each in one short line, then your pick and why in a few words. When only one option makes sense, give that one.
- Ask about decisions with a real trade-off, such as limits, what to do with existing violations, or a tool with a cost. Do not ask about rule names or configuration details.

## Writing the checks

- **One branch per BRD.** When this is part of preparing a BRD, write on that BRD's branch, created from an up-to-date `main` if it does not exist yet. Its implementation continues there and ships in the same pull request. Never put the preparation on a separate branch or open a pull request for it.
- **Write rules about the layout, not about today's files.** Match kinds of code and folders by pattern, so a module added later is covered without a new rule. Everything not allowed is forbidden, modules included.
- **Keep one source for which module may call which:** `docs/architecture.md`. Have the checks read it from there. If a tool needs its own copy, add a check that fails when the copy and the document differ.
- **Every message teaches the fix:** what is wrong, what to do instead, and when to stop and ask. For example: "`orders` may not use `billing`. It may use: `catalog`. If the feature needs this call, stop and ask the user."
- **Report errors only.** A warning is a rule nobody follows: make it an error or drop it, and make the command fail on any warning left.
- **No silent exceptions.** Turn off inline suppressions, such as comments that disable a rule, or make them fail. A real exception goes in the configuration, narrow and with its reason.
- **Tests, their helpers and generated files** may need different rules. State them by pattern, and never let app code import test code.
- **Avoid noise.** If a rule would reject correct code, narrow it, or list it for a reviewer.

## Proving the checks

A check that never failed is not known to work. Before finishing:

1. For each check, write the smallest bad example that breaks only that rule, run the check, and confirm that it fails with the right message. Cover each forbidden direction between kinds of code, a forbidden module call, and a module that does not exist yet. When a rule is configured separately for some folders, prove it in each: a later setting can silently replace an earlier one.
2. Write a good example of the same thing and confirm that it passes.
3. Prove that the checks accept the code the chosen stack forces, before any feature exists. Go through each technology and decision in `docs/architecture.md` and each Tech Design, and list the code it requires: a library call the design needs, even a deprecated one; a dependency used only from a stylesheet or a configuration file; generated files; what test mode needs. Write a good example of each and confirm that it passes. If a rule rejects it, narrow the rule in the configuration and record why under `Exceptions`.
4. Keep the examples as a test of the checks when the tools allow it, apart from app code and with their own command. Otherwise remove them.
5. Run the full command on the repository. If code exists, report how many violations each check finds, and look at a sample of each: are they real problems or noise? Fix the rule when it is noise.

If a check cannot be run in this environment, say so and report it as unproven. Never claim that it works.

## Existing code that breaks a check

Ask the user once, with the number of violations per check: fix them first as a separate task, or record today's violations as a baseline so that only new ones fail. Never loosen a rule to make old code pass, and never fix app code here.

## Protecting the checks

The implementer must not change the checks, their configuration, the baseline or `docs/code-checks.md`. List those files in `docs/code-checks.md`, one path per line and in backticks, so that a tool can compare them. When a file holds both checks and other things, such as a manifest, say which part is protected.

## `docs/code-checks.md` shape

```markdown
# Code checks

These checks enforce `docs/architecture.md` and catch common mistakes. Code for a BRD is done only when they pass. Ad-hoc work outside a BRD runs them only when the user asks.

## Running
- All checks: `<command>`
- The Tech Design's checklist: `<command>`
- Vulnerabilities: `<command>`

## For the implementer
- Run the checks often, and again after the last change.
- Fix the code, never the check. Do not change the files under "Protected files" or silence a rule.
- If a check looks wrong, or contradicts the Tech Design, stop and ask the user. If nobody can answer, finish the rest, leave that check failing and report it.

## Checks
| ID | Rule | Tool |
| --- | --- | --- |
| CC-01 | <the rule, in one line> | <tool> |

## Needs a reviewer
- <an architecture rule no check can decide, in one line>

## Exceptions
- <path or pattern>: <rule it is excused from> — <reason>

## Protected files
- <path>
```

- Rules hold for the whole repository. Never mention a BRD, a feature or their IDs: if a rule would make no sense once that feature is deleted, it belongs in its Tech Design.
- One line per rule. Cite `docs/architecture.md` instead of copying its tables.
- Every rule in the layout and decisions of `docs/architecture.md` that code can break appears under `Checks` or under `Needs a reviewer`.
- Use stable `CC-01` identifiers. Never renumber or reuse removed ones.
- Omit a section with no entries.

## Final response behavior

Report as a TLDR:

- the command, and how long it takes
- the checks added, changed or removed
- proof: how many checks failed on their bad example and passed on the good one, and any left unproven
- violations in existing code, per check
- what needs a reviewer

Do not commit unless the user asks. End with one next action: the check before coding with `dyso-tech-design-writer`. Suggest it without starting it.
