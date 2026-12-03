# ADR 0004: Share the commitlint policy as an npm preset

Status: Accepted

Date: 2026-12-03

## Context

Repositories using the shared title workflow still carry different commitlint
rules. On 2026-12-03, the latest title checks for
[cicada-sense PR 308](https://github.com/cigales-cloud/cicada-sense/actions/runs/46212439632/job/141188919008)
and [Cigales landing-page PR 457](https://github.com/cigales-cloud/landing-page/actions/runs/46031746243/job/140617018398)
rejected generated titles of 138 and 134 characters against a 100-character limit.
Their repository overrides made that rule blocking.

The latest application lint jobs for
[CloudNative-Provence PR 303](https://github.com/CloudNative-Provence/landing-page/actions/runs/47027383382/job/143983590621)
and [Escemi PR 1253](https://github.com/escemi-tech/escemi-website/actions/runs/46576152398/job/142399105754)
failed during dependency installation: TypeScript 7 did not satisfy the installed
`@astrojs/check` peer range. Those failures do not justify weakening commit checks.

## Decision

Maintain `@hoverkraft/commitlint-config` in this repository and distribute it as a
standard commitlint shareable npm package. Reuse the existing conventional preset
and the repository's four style-warning overrides. Retain all other rule severities.
Apply the same rules to every author, with no bot bypass or message rewriting.

Repositories opt in through `extends`. Explicit repository rules remain authoritative.
Keep the conventional fallback for unconfigured repositories, matching the current
Super-Linter image. Install the same pinned preset for local and CI checks. The
reusable workflows install locked root dependencies with lifecycle scripts disabled
when a repository declares the shared preset.

Keep Dependabot configurations in consumer repositories, with explicit `build`
prefixes and dependency scopes. Dependabot has no documented remote preset loader.
Schedules, directories and grouping remain repository-specific.

## Consequences

Policy updates can be versioned and reviewed as dependency updates instead of
repeated edits to copied rule sets. The title action includes the preset for
consumers without installed Node.js dependencies. A locally installed preset takes
precedence over that bundled version.

Style warnings also permit long or capitalized human-written subjects. This is
intentional: the Conventional Commits specification does not impose these style
limits. Malformed messages and unsupported types still fail. Repositories that
promote those warnings to errors accept that generated updates may need attention.

Publishing the package is a rollout step. Consumers install the package in their
repository for local linting; the workflows install it for CI. Bundling it in the
shared image could remove the root tooling manifest requirement for non-Node.js
repositories in a later release. Dependabot does not inherit these
settings automatically from the organization `.github` repository.
