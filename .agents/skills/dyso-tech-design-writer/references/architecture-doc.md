# `docs/architecture.md` shape

Write `docs/architecture.md` in this shape, following the rules after it.

```markdown
# Architecture

These are this repository's architecture and technology decisions. Every feature and task follows them; change one only with the user.

## Deployment

- App: <platform, and plan when its limits depend on it>
- Data: <where each data store is hosted>
- Environments: <such as local, preview and production>

Limits the code must respect:
- <limit, and what it means for the code, such as: requests end after 60 seconds, so longer work runs in the background>

## Modules

| Module | Business area | Owns | May call |
| --- | --- | --- | --- |
| `<slug>` | <area or subdomain from the Business Domain Model, or `—` when the layout does not cut modules by business area> | <one line: the concepts and actions it owns> | <module slugs, or none> |

## Code layout

<One line: the pattern, such as layered, feature folders, or Domain-Driven Design with Hexagonal Architecture.>

### Layout
<A tree of where each kind of code lives.>

### Kinds of code
| Kind of code | Goes here | Never here | Imports |
| --- | --- | --- | --- |
| <kind of code> | <what belongs> | <what never does> | <what it may import> |

### <Other rules, such as Data access or Wiring>
- <rule>

### Before finishing
Check the code the task wrote or changed:
- <check>
- Each way it can fail, such as bad input, a failed external call or missing state, is logged with its cause and gives the user a response distinct from success.

## Logging and errors

- Logger: <logger, how code gets it, and where its output goes>
- Every log has: <field names, including the ID that links one request's logs, and where that ID is created>
- Errors are caught and logged in: <kind of code>. Other code adds context, keeps the original cause and rethrows.
- External calls: <where the outcome and duration of each are logged>
- Never logged: <secrets, tokens and session IDs, plus this product's personal data>

Rules:
- Never drop an error. When a fallback replaces a failed operation, log what was replaced and why.
- Log each failure once, at a level that matches it: `error` when someone must act, `warn` when the app handled it, `info` for completed work that matters.
- Log named fields, not sentences, and only what someone will use.
- Users see a safe message that says what they can do, never internal details. An unexpected error also shows a reference that finds its logs.
- Check the fields the app relies on in every external response. A missing one is a failure, never empty data.
- Wrong or missing settings stop the app at startup, naming the setting.

## Resiliency

- Timeouts: <the default for external calls, and any system that needs its own>
- Retries: <where they happen, how many attempts, and the wait between them>
- Temporary failures: <what counts, such as a timeout, a rate limit or a server error>
- Limits on costly calls: <the calls, and the limit on each>

Rules:
- Every external call has a timeout.
- Retry only temporary failures, only when repeating the call is safe, and only in the place named above. Never retry on top of a library that already does.
- Retries stop at their limit, wait longer each time, and fit in the time the request or job has.
- When something optional fails, the main action still succeeds.
- Work that must not be lost is saved before it is attempted, and runs where it can be retried.

## Decisions

### <Decision name>
- Decision: <the rule, written so code can be checked against it>
- Why: <one or two lines>
- Rejected: <alternative> — <why not>
- Applies when: <situations it covers; omit when it always applies>

## Technology

### Runtime and Language
- <runtime and version>

### Application
- <framework, or "none: the platform's built-in server">

### Data and Storage
- <database or data-access library>

### External Systems
- <External system name>: <library or protocol used to reach it>

### Cross-Cutting Libraries
- <configuration, validation, logging or similar>

### Tooling
- <package manager, build, lint, format and test tools>

### Local Environment
- <local environment tool, such as containers>

### Not Used
- <a technology deliberately left out>
```

- Keep only accepted decisions. When one is replaced, rewrite or delete it; git keeps the history, and a reader should never meet a rule that no longer holds.
- `Deployment` holds where the app runs and the limits that follow from it, only those that change how code is written. Write each limit so code can be checked against it. If the deployment is not decided, say so, and list the limits that keep the likely options possible. Decisions that rely on a limit cite it instead of repeating it.
- `Code layout` holds rules only, written so code can be checked against them: no explanations or examples beyond a short one. Its sub-sections follow the pattern the user chose; the shape above is one example. In a repository with code that does not follow it, it also says how that code is treated.
- When the app has a test mode, the layout gives code that only test mode needs its own place, and says which code may import it.
- `Kinds of code` has one row per kind of unit the code is built from, such as entity, service, handler, repository or page, not one per layer or folder: Tech Designs name each unit with its kind.
- `Logging and errors` holds this repository's choices first, then the rules above. Drop a rule that cannot apply to this app, and add one only when the product needs it. Name fields and kinds of code exactly, so code can be checked against them.
- `Resiliency` follows the same rule, and holds defaults only: what one feature does when a system is down goes in its Tech Design.
- Name each decision for its topic, such as `Cross-module calls` or `Background work`, not with a number, so its name stays stable.
- Add a module to the table when a Tech Design creates it. `May call` is the only list of allowed calls between modules; a decision such as `Cross-module calls` says how they call each other and does not repeat it.
- Technology entries are one line each, with no reason: they record what is used, not why. A technology choice with a real trade-off worth remembering also gets a decision entry. Record choices, not packages: exact packages and versions belong in the manifest. Name a major version only when it constrains how code is written.
- Mark entries inferred from code and not yet confirmed by the user with `(observed)`; remove the mark once confirmed.
- Omit a section with no entries. Keep the document short enough to read in full on every task.
