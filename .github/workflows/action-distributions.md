<!-- header:start -->

# GitHub Reusable Workflow: Action distributions

<div align="center">
  <img src="../logo.svg" width="60px" align="center" alt="Action distributions" />
</div>

---

<!-- header:end -->
<!-- badges:start -->

[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)
[![Continuous Integration](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml/badge.svg)](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml)

<!-- badges:end -->
<!-- overview:start -->

## Overview

Compare or commit distributions produced by normal Node.js CI.

### CI setup

Call ci-github-nodejs/continuous-integration.yml for each package with
build: '{"artifact":"dist"}'. Then call this workflow with needs pointing to
that CI job. It compares the ordinary build artifacts with committed output,
including deleted chunks. A stale distribution fails with the paths to rebuild.
No collection step, second upload, custom test script or separate build is needed.
Keep package tests and dedicated action integration tests in normal CI.

Build artifacts must preserve the hosted runner workspace layout, as the Node.js
workflow does by default. Each artifact contains one package's complete output
(or all configured outputs of a workspace package). Container filesystem layouts
are not supported. Other artifact files cannot expand the allowed write paths.

### Automated commits

Copy the [writer caller](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.github/workflows/__commit-action-distributions.yml).
Set workflow_run.workflows to the unique, exact name of the normal pull_request
CI workflow. Merge the caller into the default branch before testing publication.
Provide CI_BOT_APP_CLIENT_ID and CI_BOT_APP_PRIVATE_KEY for an App installed with
contents write, actions read and pull requests read on the consumer repository.
Normal CI receives no App key. The writer never checks out or executes PR code.
GitHub.com is required for self-references.

Defaults discover root and actions/** packages with an action manifest and a
build script. Only dist/ output is eligible; each directory must include index.js.
Working-directories and output-directory accept newline-separated paths or globs.
The writer resolves them against the trusted PR base. New packages become eligible
for automatic commits after reaching the default branch. Comparison uses the tested
revision, so it also checks new packages and human or fork PRs.

Pull-request-authors defaults to ["dependabot","renovate"]. Presets verify logins,
immutable IDs and branch prefixes. Hoverkraft uses ["dependabot","renovate","hoverkraft"].
Custom entries require `login` and `id`; branch-prefix and commit-message-suffix are optional.
Dependabot commits include [dependabot skip]. Configure Renovate's gitIgnoredAuthors
with the writer's actual author email (Hoverkraft: 128996893+hoverkraft-bot[bot]@users.noreply.github.com).
A generated-commit trailer prevents loops. New commits trigger normal CI.

### Recovery and limits

A completed success or failure can supply output: a freshness check can fail after
a successful build. Cancelled, superseded, stale-head and unauthorized runs cannot
publish. The writer checks the originating workflow against its default-branch
configuration and rechecks the current PR head before one atomic commit.

Only artifacts created during the current run attempt are selected. Missing,
expired or ambiguous output fails closed; rerun all CI jobs after a partial rerun.
Keep build artifact retention long enough for the writer to finish.

The compressed download and extracted output limits default to 20 MiB, configurable
up to 128 MiB. Output is limited to 1,000 regular files and 50 MiB per file.
Symlinks and truncated repository listings are rejected. Stale chunks are deleted
only inside the trusted allowlist. Changes above 20 MiB use Git blob uploads and a
guarded, non-forced branch update, which does not automatically sign commits.
Check App installation and repository signature rules for publication failures.

See [ADR 0007](../../docs/adr/0007-reuse-normal-build-artifacts.md).

### Permissions

- **`actions`**: `read`
- **`contents`**: `read`
- **`pull-requests`**: `read`

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
name: Action distributions
on:
  push:
    branches:
      - main
permissions: {}
jobs:
  action-distributions:
    uses: hoverkraft-tech/ci-github-common/.github/workflows/action-distributions.yml@8236de65f1b3ceab260e7f5fd6bcab99c25940f0 # 8.0.2
    permissions:
      actions: read
      contents: read
      pull-requests: read
    secrets:
      # GitHub App private key, passed only by the trusted workflow_run caller.
      github-app-key: ""
    with:
      # Newline-separated package directories or glob patterns (`*`, `**`, `?`). Empty discovers root and `actions/**` packages with an action manifest and a build script.
      working-directories: ""

      # Newline-separated generated directories or glob patterns (`*`, `**`, `?`) relative to each package. Patterns select committed directories from the trusted base revision; matches must be non-overlapping.
      # Default: `dist`
      output-directory: dist

      # Newline-separated files required in every generated directory. Empty accepts any nonempty output.
      # Default: `index.js`
      required-files: index.js

      # JSON array of dependabot, renovate or hoverkraft presets, or objects with login, numeric account ID and optional branch-prefix and commit-message-suffix.
      # Default: `["dependabot","renovate"]`
      pull-request-authors: '["dependabot","renovate"]'

      # Prefix of ordinary build artifact names, followed by the run ID and a unique suffix.
      # Default: `prepare-build`
      artifact-name: prepare-build

      # Build script name used to discover eligible packages; this workflow never runs it.
      # Default: `build`
      build-script: build

      # Maximum compressed and extracted artifact size in MiB (integer from 1 to 128). Applied to all affected packages together.
      # Default: `20`
      max-artifact-size: 20

      # Single-line commit headline. Per-author suffixes and a loop-prevention body trailer are appended.
      # Default: `build: regenerate action distributions`
      commit-message: "build: regenerate action distributions"

      # Client ID of the GitHub App installed on the caller repository with contents write and actions and pull requests read access.
      github-app-client-id: ""
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

### Workflow Call Inputs

| **Input**                  | **Description**                                                                                                                                                                                            | **Required** | **Type**   | **Default**                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- | ---------------------------------------- |
| **`working-directories`**  | Newline-separated package directories or glob patterns (`*`, `**`, `?`). Empty discovers root and `actions/**` packages with an action manifest and a build script.                                        | **false**    | **string** | -                                        |
| **`output-directory`**     | Newline-separated generated directories or glob patterns (`*`, `**`, `?`) relative to each package. Patterns select committed directories from the trusted base revision; matches must be non-overlapping. | **false**    | **string** | `dist`                                   |
| **`required-files`**       | Newline-separated files required in every generated directory. Empty accepts any nonempty output.                                                                                                          | **false**    | **string** | `index.js`                               |
| **`pull-request-authors`** | JSON array of dependabot, renovate or hoverkraft presets, or objects with login, numeric account ID and optional branch-prefix and commit-message-suffix.                                                  | **false**    | **string** | `["dependabot","renovate"]`              |
| **`artifact-name`**        | Prefix of ordinary build artifact names, followed by the run ID and a unique suffix.                                                                                                                       | **false**    | **string** | `prepare-build`                          |
| **`build-script`**         | Build script name used to discover eligible packages; this workflow never runs it.                                                                                                                         | **false**    | **string** | `build`                                  |
| **`max-artifact-size`**    | Maximum compressed and extracted artifact size in MiB (integer from 1 to 128). Applied to all affected packages together.                                                                                  | **false**    | **number** | `20`                                     |
| **`commit-message`**       | Single-line commit headline. Per-author suffixes and a loop-prevention body trailer are appended.                                                                                                          | **false**    | **string** | `build: regenerate action distributions` |
| **`github-app-client-id`** | Client ID of the GitHub App installed on the caller repository with contents write and actions and pull requests read access.                                                                              | **false**    | **string** | -                                        |

<!-- inputs:end -->
<!-- secrets:start -->

## Secrets

| **Secret**           | **Description**                                                         | **Required** |
| -------------------- | ----------------------------------------------------------------------- | ------------ |
| **`github-app-key`** | GitHub App private key, passed only by the trusted workflow_run caller. | **false**    |

<!-- secrets:end -->
<!-- outputs:start -->
<!-- outputs:end -->
<!-- examples:start -->
<!-- examples:end -->
<!-- contributing:start -->

## Contributing

Contributions are welcome! Please see the [contributing guidelines](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md) for more details.

<!-- contributing:end -->
<!-- security:start -->
<!-- security:end -->
<!-- license:start -->

## License

This project is licensed under the MIT License.

SPDX-License-Identifier: MIT

Copyright © 2026 hoverkraft-tech

For more details, see the [license](http://choosealicense.com/licenses/mit/).

<!-- license:end -->
<!-- generated:start -->

---

This documentation was automatically generated by [CI Dokumentor](https://github.com/hoverkraft-tech/ci-dokumentor).

<!-- generated:end -->
