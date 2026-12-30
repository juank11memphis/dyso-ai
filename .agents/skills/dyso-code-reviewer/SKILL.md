---
name: dyso-code-reviewer
description: Review the code quality of a finished feature once, in a fresh session, and return a short report of requested changes that the coding agent then implements, with no second review. Looks only at how the code is designed, such as business rules in the wrong place, one rule written twice and poor modeling, never for bugs or at the quality of the tests. Use to set up docs/code-review.md before the first feature is coded; when a BRD's coding task is finished and its checks and acceptance tests pass, to run the review (never for ad-hoc work outside a BRD); and when implementing a review report.
---

# Code Reviewer

## Purpose

Catch, once per feature, the code quality problems that no check or test can see, while they are still cheap to fix.

**This is not a bug hunt.** Take it as given that the app does what it should: the unit tests and the acceptance tests own that. Never look for bugs, missing behavior, race conditions, security holes or unmet acceptance criteria, and never report one, not even under `For the user`. A bug that the tests miss is fixed by better tests.

**It is not a test review either.** Never review test files, their helpers or what they cover, and never request a test: `dyso-unit-test-writer` and `dyso-verification-suite-writer` own those. Read a test only to understand the code.

There is **one review and one round of changes**. Never review the changes, and never start a second review: reviewers always find something more, and the loop never ends. The code checks and the acceptance tests, run again after the changes, are what protects the result.

This skill does not own the architecture rules (`dyso-tech-design-writer`), the code checks (`dyso-code-checks-writer`) or the tests.

## The order

1. The coding agent finishes: the code checks and the acceptance tests pass.
2. A reviewer in a fresh session, which did not write the code, reviews it and returns the report.
3. The coding agent implements the report.
4. The code checks and the acceptance tests pass again. The work is done.

If the task or the tool running it says the review happens separately, the coding agent stops after step 1. Otherwise it starts the reviewer itself, as a fresh agent or session with the model `docs/code-review.md` names, and gives it only the Feature issue and the commit the implementation started from (`<base>` in `AGENTS.md`): no summary or defense of the code. If it cannot start one, it tells the user that the review is pending. It never reviews its own code in the same session.

## Choices the user makes

`docs/code-review.md` records them once per repository, before the first feature is coded, because the review itself usually runs with nobody there to answer. To set it up, ask the user one question at a time, 60 words at most, each with your recommendation, and write the file. When this is part of preparing a BRD, write on that BRD's branch, created from an up-to-date `main` if it does not exist yet. Its implementation continues there and ships in the same pull request. Never put the preparation on a separate branch or open a pull request for it. Do not commit unless the user asks.

When reviewing, never ask these questions. If the file is missing, use the recommendations, and say so in the report's first line.

- **Reviewer model:** recommend a stronger one than the coding agent's.
- **Most requests per review:** recommend 10.
- **Extra things to look for:** recommend none until a problem keeps coming back.

```markdown
# Code review

- Reviewer: <model>
- Most requests per review: <number>
- Also look for: <problem, in one line>
```

Omit the last line when there is nothing extra.

## Reviewing

Read, in this order:

1. `docs/architecture.md`, and `docs/code-checks.md` if present, for what the checks already cover and what is listed under `Needs a reviewer`.
2. The BRD and the Tech Design on the Feature issue, and the parts of `docs/business-domain-model.md` they cite.
3. Every change since the starting commit except tests, then the existing code it touches or should have reused.

Understand the design before judging any line: which parts the change has, what each is responsible for, how they depend on each other, and where the rules live. The problems that matter most show up there.

Then go through every entrypoint, external-system client, store, query, prompt and schema the change touches, one by one, and ask of each: does it decide anything about what the product does? These are the places where misplaced rules hide.

Look for, most important first:

- **Business rules in the wrong place:** a decision about what the product does, made in an entrypoint, the code that talks to an external system, a query, a prompt or the database schema, when the code layout puts it elsewhere. This includes how a thing's state may change, and the order of steps that span several modules.
- **Feature code in shared code:** a feature's paths, settings or helpers in a place meant for code that belongs to no feature.
- **One rule in several places:** the same rule, limit or default written more than once, even in different words.
- **Poor modeling:** one concept split in two, two concepts forced into one, a concept left implicit, or names that differ from the domain's language.
- **Tight coupling:** a part that knows another's internals or a provider's details, or an external system wired in so directly that it cannot be replaced or faked.
- **Code that is hard to change:** a likely change, such as a new rule or another provider, would touch many files.
- **Needless complexity:** layers, abstractions or options that neither the BRD nor the architecture needs, or a unit that does several jobs.
- **Repeated steps** that each new page, route, job or handler would have to copy.
- **Repository patterns not followed:** those in `docs/architecture.md`, such as `Logging and errors` and `Resiliency`, and the structure the Tech Design sets. Judge the pattern, not whether each failure is handled correctly.
- **Everything else** about code quality under `Needs a reviewer` and in `docs/code-review.md`.

Judge the design too, not only whether the code follows it: following the Tech Design or `docs/architecture.md` exactly does not make the code right. Where a problem comes from never decides where it goes in the report; what its fix needs does (see `For the user` below).

Request a change only when all of these hold:

- It breaks a written rule about the code, or you can name what it makes harder: which change or which reader pays for it, and how. "The user would see…" is a bug, not a reason.
- You confirmed it by reading the code, including whatever calls it. Never report a guess.
- A check does not already cover it.
- It is in code this feature wrote or changed.
- Fixing it is worth the risk of changing code that works.
- Its fix needs no one's decision. Otherwise it goes under `For the user`.
- The fix puts every piece where the code layout says it belongs. Never move a feature's code into shared code, or anywhere else it does not belong, to remove a repeat or to get around an import rule. When the layout has no right place for it, report it under `For the user` instead.

Never request style or naming preferences, optional improvements, or anything for a future no document mentions. Stay within the limit, and do not fill it: "No changes requested" is a good result.

Do not edit code, run fixes or change any document.

## The report

Return it as your final message, and save it only where the task asks.

```markdown
# Code review

<One line: the number of changes requested, or "No changes requested.", and the number of problems for the user, if any>

## Changes requested

### 1. <The problem, in one line>
- Where: `<file:line>`, and every other place it appears
- Why: <the rule it breaks, with its document, or what it makes harder to change or understand>
- Change: <what to do, specific enough to act on without asking>

## For the user

### 1. <The problem, in one line>
- Where: `<file:line>`, and every other place it appears
- Why: <the rule it breaks, with its document, or what it makes harder to change or understand>
- Needs you because: <the decision, change or trade-off only a person can settle, with your recommendation>
- Then: <what would change, and the skill that changes a document, if one must>
```

- Most important first. One problem per entry, with all its places.
- A problem goes under `For the user` only when its fix really needs a person, because it would:
  - go against a decision in `docs/architecture.md` or the Tech Design, or change the code layout;
  - change what the app does;
  - add a dependency, a technology or a service, or need something only the user can provide;
  - or pick between reasonable fixes with real trade-offs that no document settles.
- Otherwise request the change, wherever the problem comes from, even when the code does exactly what the Tech Design spells out, such as which files, helpers or steps to write: that is not a decision. Say in `Why` what part of the Tech Design the change departs from.
- Omit an empty section.

## Implementing the report

1. Handle every request, in order. Confirm each one in the code before changing anything.
2. **Do it, or decline it with a reason,** such as a request that is wrong, breaks an acceptance criterion or goes against a decision in `docs/architecture.md` or the Tech Design. Changing code that the Tech Design only spells out is not a reason to decline. Declining is better than a change you believe is harmful.
3. Change only what the request needs, including the tests that the change itself breaks. Do not touch anything under `For the user`.
4. Run the code checks and the acceptance tests until both pass. If a request cannot be done without breaking one, undo it and decline it.
5. Stop. Do not ask for another review.

Report each request as done or declined, with the reason for each declined one, and pass on everything under `For the user`.
