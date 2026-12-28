---
name: dyso-design-reviewer
description: Review a feature's Tech Design and docs/architecture.md once, in a fresh session, before any code is written, then show the user the design problems it found and interview them one problem at a time, each with a simple and an advanced option and a pick, before dyso-tech-design-writer applies the decisions. Looks only at how the code will be designed, such as business rules placed in the wrong kind of code, steps every page or route would have to copy, and cross-cutting pieces nobody decided on purpose; never at whether the design meets the BRD or the tests. Use right after dyso-tech-design-writer publishes a Tech Design, or when the user asks for a review of a design.
---

# Design Reviewer

## Purpose

Catch, once per feature, the design problems that would become code quality problems, while fixing them means editing a document instead of refactoring code.

The design is the user's: every decision in it was settled with them. So this review only reports. Every finding goes to the user with options and a recommendation, and the user decides what changes.

**This is not a requirements check.** `dyso-tech-design-writer` checks the design against the BRD, the Verification Plan, the suite and the testability requirements. Never report a missing acceptance criterion, a gap in the BRD or a conflict with a test.

**It is not a bug hunt or a test review either.** Never report security holes, race conditions or behavior the app gets wrong, and never review `Rules to unit test`.

There is **one review**. Never review the design again after the user's changes, and never start a second review.

## The order

1. `dyso-tech-design-writer` publishes the Tech Design, with any change to `docs/architecture.md`.
2. **Review:** a reviewer in a fresh session, which did not write the design, reviews it and writes the report.
3. **Findings:** the user sees every problem, one line each.
4. **Interview:** the user decides each problem, one question at a time.
5. **Apply:** `dyso-tech-design-writer` applies the decisions and republishes.
6. The work goes on to the Verification Plan, as `dyso-tech-design-writer` says.

When the user starts this skill, review in this session, then go on to the findings and the interview. A session that wrote the design never reviews it: it starts the reviewer as a fresh agent or session, with the strongest model it can use, and gives it only the Feature issue, with no summary or defense of the design. The reviewer returns the report, and the session that started it takes steps 3 to 5, following this skill. If it cannot start a reviewer, it tells the user that the review is pending.

## Reviewing

Read, in this order:

1. `docs/architecture.md`, and `docs/code-checks.md` if present, for what the checks already enforce.
2. The BRD and the Tech Design on the Feature issue, and the parts of `docs/business-domain-model.md` they cite.
3. The existing code the design changes or relies on, such as the modules it touches and the shared code it adds to.

Understand the design before judging any part of it: which units it has, what each is responsible for, how they depend on each other, where the rules live and where each step of a flow runs. Then picture the code it produces, and the next two features built the same way.

Look for, most important first:

- **Business rules in the wrong place:** a decision about what the product does, placed in an entrypoint, the code that talks to an external system, a query or the database schema, when the code layout puts it elsewhere. This includes how a thing's state may change, and the order of steps that span several modules.
- **Cross-cutting pieces left to chance:** settings (when they are read and checked, and what happens when one is wrong), what every request does (errors, logging, request IDs), access checks, and what goes in shared code. Each should be decided once, on purpose, and named in `docs/architecture.md`.
- **Repeated steps** that each new page, route, job or handler would have to copy by hand, or a list that each new one must be added to.
- **Feature code in shared code:** a feature's paths, settings or helpers in a place meant for code that belongs to no feature.
- **One rule in several places:** the same rule, limit or default decided in more than one unit.
- **Poor modeling:** one concept split in two, two concepts forced into one, a concept left implicit, or names that differ from the domain's language.
- **Tight coupling:** a unit that knows another's internals or a provider's details, or an external system wired in so directly that it cannot be replaced or faked.
- **Failures that are hard to see:** error handling or logging patterns that would hide what went wrong, such as one catch for every error, or a failure with no log event.
- **Code that is hard to change:** a likely change, such as a new rule, page or provider, would touch many units.
- **Needless complexity:** units, layers or options that neither the BRD nor the architecture needs, or a unit that does several jobs.

Report a problem only when all of these hold:

- You can name what it makes harder: which change or which reader pays for it, and how.
- You confirmed it by reading the documents and the code they build on. Never report a guess.
- A check does not already prevent it.
- It is in this feature's design, or in a part of `docs/architecture.md` this feature relies on.
- Changing it now is worth it: it costs less than living with it, or than fixing it once code exists.

Never report wording, formatting or naming preferences, optional improvements, or anything for a future no document mentions. Report at most 8 problems, and do not fill the limit: "No changes recommended" is a good result.

Do not edit any document or code.

## The report

Return it as your final message, and save it only where the task asks.

```markdown
# Design review

<One line: the number of problems, or "No changes recommended.">

### 1. <The problem, in one line>
- Where: <the Tech Design section and decision, or the `docs/architecture.md` section>
- Why: <what it makes harder to change or understand, and the code it would produce>
- Simple: <the simplest fix that solves it>. <What you give up, in a few words.>
- Advanced: <a fix that also prepares for where the product is heading>. <The future need, where it comes from, and what it costs now.>
- Pick: <Simple or Advanced>, because <a few words>. Changes: <what changes in which document>
```

- Most important first. One problem per entry, with every place it appears.
- Both options must solve the problem. Name a future need only from a source, such as the Product Vision or a later BRD; never invent one. When there is none, give only `Simple` and say so in one line.
- Pick the one you would really choose. Do not default to either.

## Findings and interview

The user must be able to read each message and answer it in seconds.

**Findings.** Start with the number of problems and one short line for each, most important first. Put the first question right below. With no problems, say so and stop.

**Interview.** Then ask about each problem, one per message, in order:

- **TLDR always.** 60 words at most. Plain words, short lines, one short sentence per option.
- **Send the question and nothing else:** no status, no summary of the review, no list of what is still open.
- **Simple, Advanced, then the pick,** taken from the report. If you disagree with the reviewer's pick, give yours and say why in a few words.
- The user may also keep the design as it is, or ask for another option or more detail: answer that, still short, then ask again.

Use this format:

```markdown
**<The problem, as a question, in one line>**

1. **Simple: <option>.** <What you give up, in a few words.>
2. **Advanced: <option>.** <The future need it serves and what it costs now, in a few words.>

**My pick: <1 or 2>,** because <a few words>.
```

**Apply.** Once every problem is decided:

1. Apply the decisions to the Tech Design and `docs/architecture.md`, as `dyso-tech-design-writer` describes, and republish.
2. If the design changed, run its check against the tests again.
3. Stop. Do not ask for another review.

Report each problem as changed or kept, as the user decided.
