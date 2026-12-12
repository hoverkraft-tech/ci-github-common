# ADR 0007: Reuse normal build artifacts for distribution maintenance

- Status: Accepted
- Date: 2026-12-12
- Supersedes: Distribution transport and isolated test orchestration in [ADR 0005](0005-action-development-contract.md) and [ADR 0006](0006-action-ci-adoption.md)

## Decision

Use the generic Node.js CI workflow for build, lint, source tests and artifact
upload. Common's existing distribution workflow consumes those ordinary artifacts
for read-only comparison during CI and authorized commits after CI completes.
Remove the custom JSON collection protocol and the separate isolated-test action.
Existing action integration workflows exercise the actual committed bundles.

The comparator checks all discovered action packages at the tested revision.
The privileged writer keeps its trusted-base allowlist, author policy, workflow
identity checks, current-head guard and atomic publication. It never executes
PR code. Each artifact must contain one complete package's output. Only artifacts
created during the current attempt qualify; ambiguous or missing output fails.
The supported artifact layout is the generic Node.js workflow's hosted runner
workspace. Container filesystem layouts require separate design if a consumer
needs them.

## Release order

Common uses released Node.js tooling, so it can ship first. Node.js then adopts
that Common release and removes the distribution behavior from generic CI.
Provider candidates consume these releases afterwards. Do not pin Common to the
Node.js PR: that would recreate the release cycle.

Common's existing released Node.js dependency still runs its older distribution
checks during this transition. Its pinned Common implementation remains available.
Remove that duplication by adopting the next Node.js release, without a new wrapper.
