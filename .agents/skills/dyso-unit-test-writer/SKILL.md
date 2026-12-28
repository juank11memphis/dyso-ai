---
name: dyso-unit-test-writer
description: Write a few strong unit tests for the rules that deserve them, take what is correct from the requirements instead of the code, and use mutation testing to prove that each test catches real mistakes. Use when coding a BRD whose Tech Design lists rules under "Rules to unit test", and when the user asks for unit tests, such as for a bug fix. Outside a BRD, write unit tests only when the user asks.
---

# Unit Test Writer

## Purpose

Protect the rules where a mistake is easy to make, hard to see from outside, or harmful. A few strong tests do that; hundreds of weak ones only slow every change down. The number of tests and the coverage percentage are never goals.

Acceptance tests already prove that the app works for its users. A unit test earns its place by catching a mistake they would miss or would not pinpoint.

This skill does not own acceptance tests, evals, integration tests or the code checks.

## Which rules to test

The Tech Design's `Rules to unit test` is the list, approved by the user. Test every rule on it and nothing else. If it says none, write no unit tests.

A rule belongs on the list only when it:

1. **has many combinations,** such as a price that depends on plan, region and discount;
2. **has an exact limit,** such as a time, a length or a maximum count;
3. **is hard to trigger from outside,** such as two updates at once or a failure halfway; or
4. **does real harm when wrong,** such as exposing private data, losing records or charging the wrong amount. Here, overlap with acceptance tests is fine.

These never qualify: code that only loads, saves or passes data on; pages, routes and wiring; fixed texts and error wording; prompts; types; and guards against values that cannot arrive.

If the code shows that another rule qualifies, do not test it silently: report it as a proposed addition. Without a Tech Design, such as when the user asks for tests outside a BRD, propose the list to the user first.

## Writing the tests

- **Requirements say what is correct.** Take each expected result from the BRD, the business domain model or the user, before reading how the code does it. Never copy a result from running the code. If the sources do not say what should happen, ask the user.
- **If the code disagrees with the requirement, the code is wrong.** Fix the code, never the expected result.
- **Test through the public function** that applies the rule. Never test private helpers, internal state, or which internal calls were made.
- **Name each test for the rule and the case,** in the domain's language: "a cart expires after exactly 30 minutes", not "returns true".
- **For a limit,** test just before, exactly at and just after it, with the literal value from the requirement. Never import the constant from the code: the test would stay green when the constant is wrong.
- **For combinations,** use one table of cases.
- **For a rule that must hold over a whole range,** use a property-based test when the project has a tool for it.
- **Fakes only at the boundaries to external systems,** such as storage or a provider's API, as simple in-memory versions. Never mock the project's own code, and never assert only that a fake was called.
- **Keep tests repeatable:** pass in the clock, IDs and random values.

## Fixing a bug

Write a test that reproduces the bug and watch it fail for that reason, then fix the code. Keep the test only if the rule qualifies under "Which rules to test". If the bug is visible to the user and no acceptance scenario covers it, say so, so that the Verification Plan can be updated.

## Proving the tests

Mutation testing changes the code in small ways, one at a time, and shows which changes no test notices. Once the tests pass:

1. Run the mutation tool recorded in `docs/architecture.md` on the files that hold the listed rules only, with the unit tests only. If none is recorded, ask the user, as with any technology choice. If it cannot run, break each rule by hand, one change at a time, confirm that a test fails, and restore the code.
2. Sort each change that no test noticed:
   - **Real gap:** it breaks a listed rule. Strengthen a test, or add one if none fits.
   - **Not worth a test:** it changes nothing anyone can observe, or it is not part of a listed rule. Leave it.
3. Run it again after closing the real gaps. Stop when no real gap is left. Never aim for a score: the last few points are where useless tests come from.
4. **Delete every test that adds nothing:** it catches no change that the other tests miss, and it documents no separate case of a listed rule.

Never change app code only to make the tool report fewer gaps. Mutation testing runs once per feature with its own command, not as part of the code checks.

## Existing tests

- When a rule changes, change its tests from the new requirement.
- Never weaken, skip or delete a failing test to make the work pass. Delete one only when its rule is gone or it adds nothing, and report it.
- Do not clean up tests the task does not touch, unless the user asks.

## Final response behavior

Report as a TLDR:

- each listed rule, with its number of tests
- real gaps that mutation testing found and that you closed, and any left open with the reason
- tests deleted, and why
- rules you propose to add to the list
