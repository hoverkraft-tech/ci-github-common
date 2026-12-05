# ADR 0005: Simplify action development commands

- Status: Partially superseded by [ADR 0006](0006-action-project-ci.md)
- Date: 2026-12-05
- Supersedes: The package-discovery and test-script requirements in [ADR 0002](0002-audit-action-dependency-distributions.md)

## Context

Action packages repeated distribution comparisons and CI reporter commands.
Aliases for distribution tests repeated the source test command. Host and container
jobs rebuilt the same package independently. These conventions obscure which
checks protect source behavior, committed distributions and action integration.

## Decision

An action package owns its native `test` and optional `build` commands. Node's
existing test preset configures CI reporting; custom commands remain available
for actual orchestration. Source coverage is collected once. Dedicated action
integration workflows remain responsible for their public behavior.

Default distribution discovery selects root and `actions/**` packages with an
adjacent action manifest and the selected build script. A copied `check:dist`
script is no longer required. Explicit directory and glob overrides retain their
support for other layouts, including workspace builds. Missing committed output
must fail verification rather than remove a package from discovery.

The shared test workflow owns freshness verification, including staged changes,
untracked files and deleted output. Only its host job rebuilds; both host and
container jobs execute the committed bundle in isolation. The isolated tester
uses `test` by default, or `test:distribution` when a different contract suite is
needed. Contract tests must load `ACTION_ENTRYPOINT` rather than source.

The `hoverkraft` author preset centralizes the existing immutable bot ID and
Renovate branch restriction. It requires explicit opt-in and does not change the
default authorization policy.

Repositories expose `make setup`, `make test`, `make build`, `make lint` and
`make ci`, with `make lint-fix` as a separate mutation. Setup uses lockfiles;
CI propagates failures and does not run audit or lint fixes. Native package
managers own dependency operations. Package lockfiles stay independent, including
for actions that install their own runtime dependencies; fixtures keep their
intentional package-manager differences.

## Consequences

The new shared workflow must be adopted before consumers remove `check:dist`.
The existing Node preset must be available before removing reporter-only
`test:ci` scripts. Common's distribution changes can release independently of
Node's reporting adoption, avoiding mutually dependent PR references.

Committed bundles, licenses and necessary copied assets remain required. The
read-only PR builder and privileged default-branch writer remain separate.
Trusted-base allowlists, origin and identity validation, atomic head checks,
cleanup and failure propagation from ADR 0002 are unchanged.
