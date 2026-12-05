# ADR 0006: Use Node.js CI for action packages

- Status: accepted
- Date: 2026-12-05
- Partially supersedes [ADR 0005](0005-action-development-contract.md).

## Original decision (superseded)

Use one Node.js continuous-integration call to discover action packages, run
source tests and optional lint/build scripts, verify committed distributions and
execute isolated bundles on host and container runners. Keep Common's standalone
isolation action, but remove the separate distribution test workflow.

The Node.js workflow owns project orchestration. Common owns bundle isolation and
the independent read-only rebuild/trusted writer workflow. Dedicated integration
workflows retain only actual action scenarios. Native runner options belong in the
normal package scripts; reporter configuration belongs in the shared actions.

## Release order

Release Common's distribution maintenance and isolation changes before Node.js.
Then release Node.js CI and adopt it here. The foundation stays independent of the
Node.js PR, avoiding a cyclic release dependency.

## Revised decision: native caller matrix

The extra internal workflow duplicated the public input contract and introduced
project discovery that GitHub's caller matrix already handles. Remove that layer.
Keep one `continuous-integration.yml` implementation and select each independent
package with its existing `working-directory` input. Repository callers list their
packages once in a native matrix and enable security scans on its first entry.

Package scripts still select optional checks. Explicit commands remain required.
Normal builds verify committed bundles; the existing isolation action tests them.
No extra public inputs, shared package or custom matrix generator are introduced.
Adding an action package requires adding its directory to the caller matrix.
