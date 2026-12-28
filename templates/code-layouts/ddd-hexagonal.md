# DDD + Hexagonal Architecture

> **Keep the domain pure, let the application orchestrate, let adapters translate, and keep dependencies pointing inward.**

How I like back-end code structured: where code belongs and how modules, layers and boundaries are shaped. This is a reference, not a skill: point `dyso-tech-design-writer` to it when it asks how to organize a repository, and it writes the rules into the `Code layout` section of `docs/architecture.md`. After that, agents follow `docs/architecture.md`, and nothing reads this file again.

It does not cover front-end component architecture. Server-rendered pages are driving adapters: they call the application and render its result.

## Modules come from the business subdomains

Modules are listed in `docs/architecture.md`, and code is named in the language of `docs/business-domain-model.md`. The module list follows these rules:

- **Each internal subdomain (core or supporting) is one module**, with a short slug from its name, such as `orders` for "Order management".
- **External or generic subdomains are not modules.** Reach them through adapters in the module that needs them.
- Use the domain model's ubiquitous language for modules, entities, value objects and use cases.
- Never use technical buckets such as `utils`, `api`, `db`, `services` or `helpers` as modules.

Adding a module is a repo-level decision owned by `dyso-tech-design-writer`: when a task needs a business capability no listed module covers, follow that skill instead of choosing one yourself. Do not edit `docs/business-domain-model.md`.

A module is a source-ownership boundary, not a separate service, package, database or deployable.

## Project layout

Use this layout:

```text
src/modules/<module>/domain/        # business rules
src/modules/<module>/application/   # use cases and the ports they need
src/modules/<module>/infra/         # adapters to external systems
src/<entrypoints>                   # framework entrypoints and the composition root
src/shared/                         # code that belongs to no module, such as config loading and logger setup
src/test-mode/                      # code that exists only for test mode, when the app has one
```

- A use case is one file holding its input and output types.
- Wire adapters to use cases in one composition root, at startup.
- Code only test mode needs, such as resetting state, lives in `src/test-mode/`. Only test-mode entrypoints and the startup hook import it; modules and the composition root never hold it.

## Layers: what goes where

Dependencies point inward: entrypoints call use cases, use cases use the domain and ports, adapters implement ports.

### Domain

- **Goes here:** business concepts, rules and invariants, named in the domain's language. For example: whether an order can be cancelled, when a subscription expires, which discount applies.
- **Never here:** framework, database or SDK code; HTTP, cookie or session shapes; provider protocols such as OAuth error codes or API response fields; display concerns such as view models, labels or formatting; reading the system clock or generating random values (take the time and IDs as arguments).
- **Imports:** only other domain code of the same module.

### Application

- **Goes here:** use cases, one per action the outside world can trigger, such as `placeOrder` or `cancelSubscription`. Each loads what it needs through ports, asks the domain to decide, saves through ports, and returns a result. The ports themselves, named for what the use case needs, such as `OrderStore` or `PaymentGateway`.
- **Never here:** business rules (they go in the domain); SQL, SDK or HTTP calls (they go behind a port); framework objects such as requests, responses, cookies or sessions.
- **Imports:** the domain and its own ports, nothing else.

### Infrastructure

- **Goes here:** one adapter per external system (database, identity provider, payment API, model provider), implementing a port. It translates the external system's data into domain and application types and back.
- **Never here:** business rules or decisions, in any form (see "No business logic").
- **Imports:** the ports it implements, domain types, and the external system's library.

#### One adapter per external system

Every external system, such as an identity provider, a payment API, a model provider or the database, gets its own adapter in the `infra/` of the module that needs it.

- **One adapter per external system per module.** Never route different systems, or different operations of one system, through one generic helper.
- **Each operation is its own method,** named in the domain's language, such as `chargePayment`, not for the transport call, such as `post`.
- **The adapter is the anti-corruption layer.** External DTOs, SDK types, database rows and third-party vocabulary never appear in `domain/**` or in a use case's input or output. If a change in an external API would force a change in a domain type or use case boundary, the adapter is leaking.

#### No business logic

An adapter only carries out what the domain and the application decided. It must not decide anything itself, in any form:

- **Code:** branches on business conditions, fallbacks chosen for business reasons, rules applied to the data it returns.
- **Queries:** filters or sorting that encode a rule, such as which orders a customer may see.
- **Schema:** cascades or triggers. The database never deletes or changes other records on its own, such as through a cascade or a trigger: that is a business rule, so a use case asks for it through a port.
- **Prompts:** instructions that tell a model what the business does, such as "if nothing fits, recommend from the web and say so". A prompt is code: a rule written in English is still a rule.
- **Configuration:** mappings or flags that change what the app does.

The domain decides and the use case runs the steps. The port returns typed results the use case can act on, such as `{ reply, source }`, not raw output it has to trust. When only an external system can judge something, such as a model deciding whether a message is harmful, that judgment is its own port operation returning a typed result, and the domain or use case decides what to do with it.

**Test:** if changing the adapter, or swapping it for another provider, could change what the app does rather than how it talks to the system, the adapter holds business logic. Move that logic into the domain or the use case.

### Entrypoints

- **Goes here:** pages, routes, server actions, jobs, webhooks and framework hooks (such as auth library callbacks). Each turns framework input into a use case call and the result into a response or page. Display concerns live here.
- **Never here:** business rules; database, SDK or adapter calls; calls to another entrypoint.
- **Imports:** use cases and the composition root.

If you are unsure where a line of code goes, ask: is it a business rule (domain), the order of steps for one action (application), talking to an external system (infrastructure), or framework input and output (entrypoint)?

## Working in existing code

The first task sets the structure and every later task copies it.

- **First task in an empty repository:** create the module layout for the modules the task needs, even if the feature is small.
- **New code always follows this structure,** even when the surrounding code does not.
- **When code the task changes breaks these rules,** such as business logic in a route or framework hook, a generic helper for several external systems, or one file holding several modules, restructure it into the right modules and layers as part of the task.
- Leave code the task does not touch as it is.

## Before finishing

Check the code the task wrote or changed:

- Each piece of code lives in the module of the subdomain that owns it.
- Domain code imports nothing from application, infrastructure or any framework, and holds no provider protocols or display concerns.
- Entrypoints only translate and call use cases.
- Only entrypoints import the composition root, and nothing it imports imports it back.
- Each external system has its own adapter, and each operation its own named method.
- No external DTO, SDK type or database row appears in domain code or in a use case's input or output.
- No adapter holds business logic, in its code, queries, prompts or configuration.
