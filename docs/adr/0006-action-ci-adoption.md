# ADR 0006: Release public cleanup before internal CI adoption

- Status: Superseded by [ADR 0007](0007-reuse-normal-build-artifacts.md)
- Date: 2026-12-07
- Partially supersedes: [ADR 0005](0005-action-development-contract.md)

## Context

Node.js CI owns package testing, distribution verification and report production.
Common's public distribution test workflow duplicates that orchestration. Its
removal is breaking because it was published in Common 5.0.0.

The new Node.js workflow needs Common's distribution collection API. Adopting
unreleased Node.js tooling in Common would make their releases depend on each other.

## Decision

Remove the public distribution test workflow in Common 6.0.0. Move its existing
implementation into an internal check so Common remains fully tested with released
Node.js tooling. Keep the standalone isolation action and trusted writer public.
Local Make targets use locked installs and checks that do not apply fixes.

Release Common first, then release Node.js using that Common release. Adopt the
released Node.js workflow through Common's native package matrix afterwards.
That internal adoption removes the temporary distribution check, repeated package
test calls and report conversion bridge. It does not remove another public API.

## Consequences

Consumer-facing removals are grouped into one Common major release. The later
internal cleanup can ship without a second major release. Preserve current
package-manager support, integration tests, coverage scope and writer validation
when adopting Node.js CI. Both release branches use released dependencies before
merging; temporary candidate pins are restricted to the draft adoption PR.
