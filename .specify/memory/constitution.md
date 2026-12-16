<!--
Sync Impact Report
==================
Version change: (uninitialized template) → 1.0.0
Bump rationale: First ratification. The existing file held only the unfilled template scaffold,
so no project-specific principles needed to be kept. Initial version is 1.0.0.

Modified principles (template placeholder → ratified title):
  - [PRINCIPLE_1_NAME] → I. Microservices & Modular Architecture
  - [PRINCIPLE_2_NAME] → II. Local-to-Cloud Parity, Containers & Kubernetes
  - [PRINCIPLE_3_NAME] → III. CI/CD & Production Readiness
  - [PRINCIPLE_4_NAME] → IV. Observability by Default
  - [PRINCIPLE_5_NAME] → V. Actionable Failure Alerting
Added principles:
  - VI. Automated Testing & Bug-Hunting Gate (NON-NEGOTIABLE)
  - VII. Code Standards, Documentation & PR Artifacts
Added sections:
  - System Quality Attributes (from [SECTION_2_NAME])
  - Development Workflow & Quality Gates (from [SECTION_3_NAME])
  - Governance (filled in)
Removed sections: none

Templates (not modified by this command; they read the constitution at runtime):
  ✅ .specify/templates/plan-template.md: "Constitution Check" gate reads principles I–VII
  ✅ .specify/templates/spec-template.md: no mandatory section conflicts
  ✅ .specify/templates/tasks-template.md: tasks MUST now include test, observability,
     alerting, docs, and bug-hunt tasks per Principles IV–VII

Repository artifacts the constitution expects that do not exist yet (follow-up, not done here):
  - Root VERSION file and CHANGELOG.md (Principle III)
  - docs/architecture/v<VERSION>.md (Principle VII)
  - Executable local bootstrap steps in README.md (Principle II)

Deferred placeholders: none
-->

# Island Constitution

## Core Principles

### I. Microservices & Modular Architecture

- The system MUST be split into services along clear **bounded contexts**. Each service has one
  responsibility and owns its data. No service may read or write another service's storage
  directly.
- Services MUST communicate only through explicit, versioned contracts (HTTP/gRPC APIs, events, or
  message schemas). Contracts live with their owning service and are documented (see VII).
  Breaking changes to a contract MUST go through a new version or a deprecation window.
- Inter-service communication boundaries (sync vs. async, caller → callee, timeouts, retries)
  MUST be stated in the feature plan and the architecture doc.
- Every external integration (third-party APIs, email, payments, storage, LLM providers, etc.)
  MUST sit behind an adapter/port interface owned by the domain. Domain logic MUST NOT import
  vendor SDKs directly, so providers can be swapped, faked in tests, or upgraded without
  touching domain code.
- **Proportionality (Simplicity)**: a new service MUST be justified by a distinct bounded context,
  scaling profile, or failure-isolation need recorded in the plan's Complexity Tracking. Without
  that justification, start as a module inside an existing service, with the same interface
  discipline, so it can be extracted later.

**Rationale**: Modularity and explicit contracts keep change local and let parts evolve or fail
on their own. Adapters keep vendor churn out of domain logic. The proportionality rule stops
splitting things up just for the sake of it.

### II. Local-to-Cloud Parity, Containers & Kubernetes

- Every service MUST ship as a reproducible, production-hardened Docker image: pinned base image
  and dependency versions, multi-stage build, non-root user, minimal runtime image, no secrets
  baked in, and a `HEALTHCHECK` or an equivalent probe endpoint.
- Every service MUST have Kubernetes manifests or a Helm chart with liveness, readiness (and
  startup where relevant) probes, CPU/memory requests and limits, and configuration injected
  through env vars, ConfigMaps, or Secrets.
- The full system MUST run locally through a single documented orchestration entry point
  (Docker Compose or a local Kubernetes cluster such as kind/k3d/minikube). Local and cloud MUST
  use the same images, and differ only in configuration.
- The root README (or a linked `docs/` page) MUST hold current, executable setup steps that take
  a fresh clone to a running local environment. Any change that breaks or changes these steps
  MUST update them in the same PR.

**Rationale**: Parity removes "works on my machine" failures, makes incidents reproducible
locally, and lets any contributor bootstrap without tribal knowledge (Human Factors).

### III. CI/CD & Production Readiness

- CI MUST run on every PR and on every push to protected branches, and MUST block merging when
  any of these fail: format check, lint, unit tests, integration tests, and container image
  builds for every changed service.
- The pipeline MUST produce versioned, immutable, deployable artifacts (images tagged with the
  SemVer and the commit SHA). Deployments MUST come from those artifacts, never from rebuilds.
- Production readiness MUST be checked automatically before deploy: manifests validate, images
  build, probes and resource limits are present, and required config/secrets are declared.
- The repository root MUST have a `VERSION` file (SemVer `MAJOR.MINOR.PATCH`) and a
  `CHANGELOG.md` (Keep a Changelog format). Both MUST be updated for every release, and the
  release tag MUST match `VERSION`.
- Secrets used by CI/CD MUST come from the CI secret store or the runtime secret manager, never
  from the repository.

**Rationale**: Automated gates make quality repeatable (Testability, Trust), and immutable
versioned artifacts make releases traceable and rollbacks safe (Resiliency).

### IV. Observability by Default

- Every service MUST expose a Prometheus-compatible `/metrics` endpoint.
- Every API endpoint and every external integration call MUST emit at least:
  - a request/call counter,
  - a latency histogram,
  - a failure counter,
  labeled by `service`, `operation` (route or method), `dependency`/`provider` (for outbound
  calls), and `status`/`error_category`. Label values MUST have bounded cardinality: no user
  IDs, raw URLs, or free-form error text.
- Services MUST write structured logs (JSON) with timestamp, level, service, operation, and a
  correlation/request ID that is passed across service boundaries. Logs MUST NOT contain secrets,
  tokens, or unredacted personal data.
- Grafana dashboards MUST be stored as code in the repository and versioned. At minimum they show
  throughput, latency (p50/p95/p99), error rates, and service health/up status for every
  service and external dependency.
- A new service, endpoint, or integration is not done until its metrics show up on a dashboard.

**Rationale**: You cannot operate, debug, or improve what you cannot see (Observability). A
consistent label scheme makes dashboards and alerts generic across services.

### V. Actionable Failure Alerting

- Alert rules MUST be stored as code and versioned next to the dashboards. They MUST cover at
  least: elevated error rate, failure count spikes on external dependencies, and service/target
  outages (`up == 0` or failing probes).
- Every threshold and evaluation window MUST be configurable, and every rule MUST set an
  anti-noise `for` duration. Notification routing MUST set grouping and repeat intervals
  (cooldowns) so one incident does not page repeatedly.
- Alerts MUST reach at least one zero-cost channel (SMTP email, or a free webhook/messaging
  integration such as Discord, Slack, or Telegram). Channel endpoints and credentials MUST be
  supplied only through environment variables or a secret manager, never hardcoded or committed.
- Every alert MUST link to a short runbook (`docs/runbooks/<alert>.md`) covering what it means,
  likely causes, first diagnostic steps, and how to mitigate or roll back.
- An alert that is not actionable MUST be fixed or removed, not ignored.

**Rationale**: Alerts exist to start a useful human response (Human Factors, Resiliency). Noise
erodes trust in alerting, and leaked credentials break Security.

### VI. Automated Testing & Bug-Hunting Gate (NON-NEGOTIABLE)

- Every change to behavior MUST add new tests and/or update existing ones, at both unit and
  integration level where the change touches both. A fix MUST include a regression test that
  fails without the fix.
- Integration tests MUST exercise real application wiring (routing, configuration loading,
  serialization, error handling, and metric emission) against isolated test doubles (fakes behind
  the adapter interfaces from Principle I, or HTTP stubs) or ephemeral containers (e.g.
  Testcontainers, Compose test profiles).
- CI MUST NOT call paid external APIs or use real provider quotas. Live-provider checks, if they
  exist, MUST be opt-in, run manually, and stay out of the merge gate.
- Tests MUST be deterministic: no reliance on wall-clock timing, test order, or shared mutable
  state. Flaky tests MUST be fixed or quarantined with a tracking issue within one working day.
- Before any implementation change is called done, there MUST be a dedicated **bug-hunting pass**
  that reviews and, where practical, tests: edge cases and boundary inputs; empty, null, and
  oversized inputs; concurrency and race conditions; timeouts, retries, and partial failures of
  dependencies; failure modes and error paths; and regressions in nearby behavior. Findings and
  their resolution MUST be recorded in the PR (see VII).

**Rationale**: Testability is a design property. Adapters make it cheap, and real wiring tests
catch the integration bugs unit tests miss. A deliberate bug hunt catches the failures that
happy-path tests never reach.

### VII. Code Standards, Documentation & PR Artifacts

- **Formatting & linting**: all code MUST pass the stack's standard formatter and linter (for
  example Prettier/ESLint, Black or Ruff, gofmt/golangci-lint) with the repository config. CI
  enforces this (Principle III). Suppressions MUST be inline and include a reason.
- **Code documentation**: all public interfaces, service contracts (OpenAPI/AsyncAPI/proto),
  adapters, configuration schemas (every env var: name, type, default, required?), and
  non-obvious logic MUST have docstrings or comments in the language's standard style. Comments
  explain *why*, not *what*.
- **Release architecture docs**: every release MUST add or update
  `docs/architecture/v<MAJOR.MINOR.PATCH>.md` describing the services and their responsibilities,
  data flows, external dependencies, and the observability/alerting topology. Mermaid diagrams
  SHOULD be used where they make things clearer.
- **PR artifacts**: every PR description MUST include a human-readable summary with these
  sections:
  1. **What changed**
  2. **Why**
  3. **Architectural impact** (services, contracts, data, infra; "none" if none)
  4. **Tests added/run** (and their results)
  5. **Bug-hunt findings** (what was checked, what was found, how it was resolved)

**Rationale**: Consistent code and current docs lower the cost of every future change (Human
Factors, Simplicity). PR artifacts make review, audit, and onboarding possible without
re-deriving intent.

## System Quality Attributes

Every design decision, plan, and review MUST be checked against the system qualities from
design-principles.info. When qualities conflict, the plan MUST state the trade-off.

| Quality | Concrete expectation in this project |
|---|---|
| **Simplicity** | Choose the simplest design that meets the requirement; prefer managed or standard tools; every extra service or moving part is justified in Complexity Tracking (I). |
| **Modularity** | Bounded contexts, single-responsibility services, versioned contracts, adapters for external integrations (I). |
| **Security** | No secrets in code, images, or logs; least-privilege service accounts and containers (non-root); untrusted input validated at every boundary; dependencies pinned and scanned in CI. |
| **Trust** | Service-to-service and user authentication/authorization are explicit and documented per contract; secrets delivered at runtime via env/secret store and rotatable. |
| **Observability** | `/metrics`, structured logs, correlation IDs, dashboards-as-code (IV). |
| **Testability** | Dependencies injected through interfaces; unit + integration tests with doubles or ephemeral containers; bug-hunting gate (VI). |
| **Resiliency** | Every outbound call has a timeout; retries are bounded, use backoff, and only target idempotent operations; readiness probes gate traffic; failures alert with runbooks (II, V). |
| **Scalability** | Services are stateless where possible (state in owned stores); resource requests/limits set; horizontal scaling MUST NOT require code changes. |
| **Human Factors** | Executable bootstrap docs, actionable low-noise alerts, runbooks, readable PR summaries and architecture docs (II, V, VII). |

## Development Workflow & Quality Gates

- **Spec-driven flow**: features go through specify → plan → tasks → implement. The plan's
  *Constitution Check* MUST evaluate Principles I–VII and the quality table above. Violations
  MUST be justified in Complexity Tracking or resolved before implementation.
- **Task completeness**: task lists for a feature MUST include, where applicable: tests (unit +
  integration), metrics instrumentation, dashboard and alert updates, runbook entries, container
  and Kubernetes manifest changes, docs/config schema updates, and an explicit bug-hunting task.
- **Definition of Done** for any change:
  1. Formatter and linter pass.
  2. Unit and integration tests are added or updated, and they pass in CI.
  3. Images build. Manifests and Compose stay valid and in sync.
  4. Metrics, dashboards, and alerts cover new endpoints and integrations.
  5. The bug-hunting pass is done and recorded.
  6. Docs are updated (README bootstrap, contracts, config, architecture doc if releasing).
  7. The PR summary includes all required sections.
- **Release gate**: `VERSION` bumped, `CHANGELOG.md` updated, `docs/architecture/v<VERSION>.md`
  added or updated, and release tag matches `VERSION`.
- **Branching**: work happens on feature branches merged into `dev`. `main` receives releases
  only. Direct pushes to `main` are not allowed.

## Governance

- This constitution overrides conflicting practices, templates, and guidance in this repository.
  Spec Kit templates and commands MUST read it and enforce it at the plan and review gates.
- **Amendments**: proposed through a PR that changes `.specify/memory/constitution.md`, with a
  Sync Impact Report, a rationale, and a migration plan for existing code if obligations change.
  The repository owner approves amendments.
- **Versioning policy** (SemVer for this document):
  - MAJOR: removing or redefining a principle in a backward-incompatible way.
  - MINOR: adding a principle or section, or materially expanding guidance.
  - PATCH: clarifications, wording, or typo fixes with no change in meaning.
- **Compliance review**: every PR review MUST verify compliance with Principles I–VII (the PR
  summary sections are the evidence). Each release MUST be checked against the Release gate.
  Deviations MUST be documented with a justification and a follow-up issue. Undocumented
  deviations block merge.
- **Periodic review**: the constitution SHOULD be revisited at each MAJOR or MINOR project
  release, to confirm the principles still fit the system's scale and needs (Simplicity).

**Version**: 1.0.0 | **Ratified**: 2026-12-16 | **Last Amended**: 2026-12-16
