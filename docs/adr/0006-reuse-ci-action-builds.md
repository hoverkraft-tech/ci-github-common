# ADR 0006: Reuse normal CI builds for distribution maintenance

- Status: Accepted
- Date: 2026-12-05
- Supersedes: The dedicated rebuild workflow in [ADR 0002](0002-audit-action-dependency-distributions.md)

## Context

Normal CI already builds each action and checks its committed distribution. A
second rebuild workflow repeats dependency installation, package-manager settings
and compilation. The security boundary requires a separate privileged writer,
but does not require a separate build workflow.

## Decision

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

## Consequences

Consumers keep normal CI plus one isolated writer caller. No new Node.js CI input
is needed. Package scripts remain the only source of build behavior.

Common can release first: its existing distribution test workflow collects its
host build. Node.js then integrates collection into continuous-integration.yml.
Common's subsequent Node.js adoption removes the separate distribution test
workflow. This preserves an acyclic release order.

The automatic write and subsequent bot rebase still require a dependency PR after
these workflows reach the default branch. Pre-merge CI can exercise collection,
artifact transport and writer contracts, but cannot activate workflow_run there.
