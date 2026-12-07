# ADR 0005: Unify action development and distribution maintenance

- Status: Accepted; public test orchestration and release sequencing superseded by [ADR 0006](0006-action-ci-adoption.md)
- Date: 2026-12-05
- Updated: 2026-12-07
- Supersedes: The package-discovery, test-script and dedicated rebuild requirements in [ADR 0002](0002-audit-action-dependency-distributions.md)

## Context

Action packages repeated distribution comparisons and CI reporter commands.
Aliases for distribution tests repeated the source test command. Separate rebuild
workflows repeated dependency installation, package-manager settings and compilation
already performed by normal CI. These conventions obscure which checks protect
source behavior, committed distributions and action integration.

The security boundary requires a separate privileged writer, but does not require
a separate build workflow.

## Decision

### Package commands and validation

An action package owns its native `test` and optional `build` commands. Node's
existing test preset configures CI reporting; custom commands remain available
for actual orchestration. Source coverage is collected once. Dedicated action
integration workflows remain responsible for their public behavior.

Default distribution discovery selects root and `actions/**` packages with an
adjacent action manifest and the selected build script. A copied `check:dist`
script is no longer required. Explicit directory and glob overrides retain their
support for other layouts, including workspace builds. Missing committed output
must fail verification rather than remove a package from discovery.

CI owns freshness verification, including staged changes, untracked files and
deleted output. Only its host job rebuilds; both host and container jobs execute
the committed bundle in isolation. The isolated tester uses `test` by default, or
`test:distribution` when a different contract suite is needed. Contract tests must
load `ACTION_ENTRYPOINT` rather than source.

Shared Node.js setup owns package-manager detection and locked installation with
lifecycle scripts disabled. Build and test steps use the detected package manager's
commands. The package's `.nvmrc` or `.node-version` selects its Node.js version;
without either file, setup keeps the runner's installed version. The standalone
distribution test workflow exposes `node-image` for its container. Renovate updates
that input's default image tag and digest. Package version files still take precedence.
Discovery rejects image overrides without a SHA-256 digest before test jobs start.

Repositories expose `make setup`, `make test`, `make build`, `make lint` and
`make ci`, with `make lint-fix` as a separate mutation. Setup uses lockfiles;
CI propagates failures and does not run audit or lint fixes. Native package
managers own dependency operations. Package lockfiles stay independent, including
for actions that install their own runtime dependencies; fixtures keep their
intentional package-manager differences.

### Distribution collection and writing

Normal CI collects already-built output after a successful build, before checking
whether committed output is stale. Each package uploads its own artifact through
the official upload action. Artifact names include the package identity and run
attempt, so native matrix jobs can upload independently.

Keep one default-branch writer, triggered by normal PR CI. Remove the dedicated
rebuild caller, helper installation and script execution, and their settings.
The writer uses the official download action, requires current-attempt output
for every affected package, validates each package separately and commits once.
It accepts completed successful or failed CI runs: stale committed output must
remain a failing check while valid build output is available to repair it.
Cancelled runs are rejected. Partial reruns require rerunning all CI jobs when
artifacts from the current attempt are incomplete.

Retain the existing author and actor identity rules, trusted-base output allowlist,
workflow identity validation, unchanged PR head, atomic writes and loop prevention.
The writer never checks out or executes PR code. A default output must include
index.js; all generated licenses and assets are included, but a bundle with no
third-party dependencies does not need an empty licenses.txt.

The `hoverkraft` author preset centralizes the existing immutable bot ID and
Renovate branch restriction. It requires explicit opt-in and does not change the
default authorization policy.

## Consequences

Consumers keep normal CI plus one isolated writer caller. No new Node.js CI input
is needed. Package scripts remain the only source of build behavior. Adopt shared
freshness verification before removing `check:dist`, and the Node test preset
before removing reporter-only `test:ci` scripts.

Common can release first: its existing distribution test workflow collects its
host build using released Node.js tooling. Node.js then integrates collection into
continuous-integration.yml. Common's subsequent Node.js adoption removes the
separate distribution test workflow. This preserves an acyclic release order.

Committed bundles, licenses and necessary copied assets remain required. Cleanup
and failure propagation from ADR 0002 are unchanged. The automatic write and
subsequent bot rebase still require a dependency PR after these workflows reach
the default branch. Pre-merge CI can exercise collection, artifact transport and
writer contracts, but cannot activate workflow_run there.
