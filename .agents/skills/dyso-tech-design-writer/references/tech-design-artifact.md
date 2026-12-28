# Tech Design artifact shape

Write the Tech Design artifact in this shape, following the rules after it.

````markdown
# <Feature Name> Tech Design

This is the plan. It fixes this feature's architecture decisions and lists, as a checklist, every file to create, change, refactor or delete. Do every item. If the code shows an item is wrong, deviate and report why.

## Sources
- BRD: <Feature issue link>, artifact last updated <timestamp>.
- Repository decisions: `docs/architecture.md`.

## Decisions

### <Decision name>
- Decision: <what this feature does>
- Why: <one or two lines>
- Rejected: <alternative> — <why not>

## Cross-module flows

### <Flow name>
<One or two lines, then a short Mermaid sequence diagram between modules and external systems.>

## Rules to unit test

| Rule | Where | Why |
| --- | --- | --- |
| <rule ID, and its name in a few words> | `<name of the unit that holds it>` | <combinations, exact limit, hard to trigger or harmful> |

## Checklist

### `<module>` (new or changed) — <its role in this feature>

| | Action | Path | Unit (kind) | Purpose | Uses | Covers |
| --- | --- | --- | --- | --- | --- | --- |
| [ ] | Create | `<path, where the Code layout puts this kind of code>` | `<name>` (<kind of code>) | <one line> | <the units and external systems it uses> | <rule and AC IDs> |
| [ ] | Change | `<path>` | `<name>` (<kind of code>) | <what changes> | <what it now uses> | <AC IDs> |
| [ ] | Refactor | `<path>` | | <what moves or changes in existing code>, because <why this feature needs it> | | |
| [ ] | Delete | `<path>` | | <why> | | |

### Repository

| | Action | Path | Unit (kind) | Purpose | Uses | Covers |
| --- | --- | --- | --- | --- | --- | --- |
| [ ] | Change | `<path>` | | <config, migration, dependency or doc change> | | |
````

## Writing rules

- Record decisions and names, not code: no function bodies, signatures or field lists. Files appear only in `Checklist`.
- Use the names the code will use, in the domain's language, and the BRD's names for external systems.
- Cite business rules and acceptance criteria by ID; do not restate them. Do not restate `docs/architecture.md` in a Tech Design.
- Every acceptance criterion appears in some row's `Covers`, except criteria that only change display text.
- For each external system the feature uses, a decision says what happens when it is slow or down, unless the defaults in `docs/architecture.md` already settle it.
- Write `Rejected` only for alternatives a reasonable implementer might otherwise pick.
- Add a cross-module flow only for actions that span modules. Omit a section with no entries, except `Rules to unit test`.
- `Rules to unit test` lists only rules that qualify under "Which rules to test" in the `dyso-unit-test-writer` skill, each approved by the user. When none qualifies, write "None".

### Checklist rules

- **One table per module** this feature creates or changes, headed with whether it is new or changed and its role in this feature, plus `Repository` for changes outside any module. Omit `Repository` when empty.
- **Complete:** list every file this feature creates, changes, refactors or deletes: all its code of every kind the `Code layout` names, wiring, entrypoints such as pages and routes, migrations, config, dependencies and docs. If the implementer will need a file, it is on the list. That includes the unit test files for `Rules to unit test`, and no others. Acceptance tests and the verification suite are not on it: they have their own owners.
- **One row per file,** with one action: `Create`, `Change`, `Refactor` or `Delete`, and the path, following the `Code layout` in `docs/architecture.md`.
- **Units:** a unit is one named piece of code of a kind the `Code layout` names, such as a service or a handler. Every unit the feature creates is its own file and its own `Create` row, in the folder the `Code layout` gives its kind; never several units in one file. Fill `Unit (kind)`, `Uses` and `Covers` for every row that creates or changes a unit; leave them empty for other rows. Never use a kind the `Code layout` does not name.
- **Checkable:** someone reading the diff can tell whether the row is done. Say what the file holds or what changes in it, and the rule and AC IDs it serves; not "clean up" or "update as needed".
- **Refactors** of existing code are listed only when this feature needs them, each with its reason, and only after the user agreed to them in the interview.
- **No code:** rows name files, units and outcomes, never function bodies, signatures or field lists.
- **Order:** rows in the order they can be built, a file before the files that depend on it.
