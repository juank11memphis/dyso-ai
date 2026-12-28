---
name: dyso-clean-code
description: Keep code clean as it grows - small files, focused units, no repeated logic, and refactoring as you go. Use for any coding task that writes or changes application code.
---

# dyso-clean-code

Apply these rules to every file you create or change, unless a more specific repo rule overrides them.

## Rules

1. **Stay within the size limits.** When `docs/code-checks.md` sets limits on file length, function length or complexity, those are the limits. Otherwise, source files end at 500 lines or fewer. This includes files that were already over the limit before your change, if you touch them. Split by responsibility, not mechanically by line count.
2. **One job per function and module.** If describing a unit needs "and", split it. Keep decisions (the rules of the domain) apart from I/O and framework code (handlers, queries, network calls), so the rules read on their own.
3. **Extract repetition on the third copy.** When the same logic, check, configuration or wrapper would appear a third time, make it one shared unit.
4. **Refactor as you go.** If your change would make existing code worse (another branch in an already long function, another copy, another concern in a module), refactor that code as part of the change instead of adding beside it. Do not refactor code your change does not touch.
5. **Fail fast on invalid input.** Validate required inputs and configuration at the boundary and reject what is missing or invalid. Never continue with a silent default, a placeholder value or a partial result the caller did not ask for.
6. **No import cycles.** No file may import, directly or through others, a file that imports it back. Break a cycle by moving the shared piece into its own file, or by passing it in as a parameter instead of importing it.

## Before you finish

Re-read every file you created or changed against these rules and fix what breaks them.
