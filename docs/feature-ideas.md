# Feature ideas

Changes to the workflow that are planned but not built yet.

## Drop the full file list from the Tech Design

Today `dyso-tech-design-writer` ends each Tech Design with a checklist of every file to create, change, refactor or delete. Instead, the design would keep only:

- its decisions and cross-module flows
- the rules to unit test
- the modules involved
- the shared pieces it adds or changes

The folder structure would still be enforced, by the `Code layout` in `docs/architecture.md` and by the code checks, such as the known-place and module boundary rules.

To build it:

- Change `dyso-tech-design-writer` and its `references/tech-design-artifact.md`.
- Remove the checklist check (CC-27) from `dyso-code-checks-writer`.

**Why:** most of the problems found in the code came from the design itself, which the agent followed exactly. A full file list makes the design long, and it pins down the structure too early.

## Give observability an owner in each feature

Today no step checks observability feature by feature:

- the code checks can't judge it
- `dyso-code-reviewer` looks only at the logging pattern
- the acceptance tests don't look at logs

The idea: `dyso-code-reviewer` also checks each flow's failures and log events. For example:

- an error caught too broadly, which hides outages and code errors
- a connection pool with no `error` listener
- a missing event, such as account created vs reused, or sign-out
- a request ID that never reaches the response
- error details lost in nested causes

**Fallback, only if this isn't enough:** run separate review passes for code quality, observability and testability, then merge them into one report (deduplicated, ranked and within the request limit). **Risk:** it adds noise.
