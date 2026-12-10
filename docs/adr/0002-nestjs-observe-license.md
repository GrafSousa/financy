# ADR 0002: Keep `@nestjs/observe` after its license change

- **Status:** accepted
- **Date:** 2026-12-09
- **Story:** TSK-54

## Context

The API uses `@nestjs/observe` (in `apps/api/src/infra/app.module.ts` and `main.ts`) for traces, metrics and logs, as decided in `docs/ai/project-context.md` ("Observability with NestJS Observe").

The Dependabot PR #13 raised it from 0.1.10 to 0.3.29. Versions up to **0.3.20 are MIT**. From **0.3.21** on, the package uses the **NestJS Observe Agent License** (see `LICENSE` and `NOTICE` in the package). In short:

- The agent may send telemetry only to the hosted service (observe.nestjs.com), or through a proxy that forwards to it.
- Exporting through an option the package ships, such as **OpenTelemetry (OTLP) export**, is allowed.
- The agent may not be used to build or feed another backend that replaces the service.
- Passing trace context (`traceparent`) between services, and a test-only collector that stores nothing, are allowed.

The repository is a public portfolio with a zero-cost constraint, so the dependency on a non-open-source license had to be a conscious choice.

## Options

1. **Pin 0.3.20 (MIT)** and add a Dependabot `ignore` for the package.
   - Fully open source; any backend can receive the telemetry; no risk of a new license change.
   - No fixes from then on. It misses the redaction hardening of 0.3.26 and 0.3.27 (credentials in URLs, headers, logs, errors and SQL), OTLP export and OpenTelemetry interop (0.3.22 and 0.3.23), trace propagation into jobs and messages, lower per-span cost (0.3.21), and later fixes.
2. **Update to the latest version** under the new license.
   - Gets the security fixes and keeps getting them; OTLP export is in the roadmap anyway (SQS, workers, Kafka, Lambda).
   - Not open source; the project depends on the hosted service and its free plan.

## Decision

Option 2: keep `@nestjs/observe` up to date under the NestJS Observe Agent License.

The redaction fixes matter more than the MIT license in a project focused on security, and OTLP export keeps a way out: if the hosted service or its free plan stops fitting, telemetry can go to an OpenTelemetry backend through the official export, or the agent can be replaced.

## Consequences

- **Good:** security and correctness fixes arrive through Dependabot as usual; no frozen dependency to maintain.
- **Cost:** a non-open-source dependency in a public repository; the observability stack is tied to one vendor's hosted service and free plan.
- **Watch:** future license or plan changes in the release notes of each Dependabot PR for this package.
- **Exit plan:** switch to OTLP export to a self-hosted or free OpenTelemetry backend, or replace the agent with the OpenTelemetry SDK for Node. Either change would get its own ADR.

Revisit if the hosted service's free plan changes, or before the release stage (stage 8).
