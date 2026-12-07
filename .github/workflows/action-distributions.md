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

<!-- badges:end -->
<!-- overview:start -->

## Overview

Commit action distributions produced by normal CI for authorized automation PRs.
This trusted workflow_run writer never checks out or executes PR code.

### Repository setup

Run each action package through ci-github-nodejs/continuous-integration.yml.
Its build job uploads generated dist/ before checking committed output. No
dedicated rebuild workflow or package-manager configuration is needed here.
Other CI can call actions/action-distributions with operation: collect and one
literal working-directories value after a successful build of the exact PR head.
Keep that step under the default success condition, before any stale-output check.

Copy the [writer caller](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.github/workflows/__commit-action-distributions.yml).
Set workflow_run.workflows to the unique, exact name of the normal pull_request
CI workflow. Merge the caller into the default branch before testing publication.
Provide CI_BOT_APP_CLIENT_ID and CI_BOT_APP_PRIVATE_KEY for an App installed with
contents write, actions read and pull requests read on the consumer repository.
The read-only CI jobs receive no App key. GitHub.com is required for self-references.

### Package and author policy

Defaults discover root and `actions/**` packages with an action manifest and a build
script, and allow changes only under their dist/ directories. Each output must
include index.js; license files and chunks are included when generated. Override
working-directories with newline-separated literal directories or glob patterns.
Output-directory supports multiple directories and patterns relative to each
package, for example `actions/**/dist` for a workspace root. Patterns resolve only
against committed directories at the trusted PR base. Selected paths must not
overlap. New packages become eligible after reaching the default branch.

Match collection and writer settings when overriding output-directory,
required-files, artifact-name or max-artifact-size. An empty required-files input
accepts any nonempty output. The writer always enforces its own trusted policy;
PR manifests or artifacts cannot expand the write scope.

Pull-request-authors defaults to ["dependabot","renovate"]. Presets validate the
creator and originating actor by login and immutable numeric ID, plus branch
prefix. Hoverkraft uses ["dependabot","renovate","hoverkraft"]. Custom rules
require `login` and `id`, with optional `branch-prefix` and `commit-message-suffix`.
Verify IDs using `gh api 'users/ACCOUNT_LOGIN' --jq .id`.

Dependabot commits include [dependabot skip] so it can rebase. For Renovate, add
the writer's actual author email to [gitIgnoredAuthors](https://docs.renovatebot.com/configuration-options/#gitignoredauthors).
Hoverkraft uses 128996893+hoverkraft-bot[bot]@users.noreply.github.com.
A generated-commit trailer prevents loops even when Renovate and the writer share
an App. The new commit triggers normal CI; no CI skip or automatic merge is used.

### Publication and recovery

The writer accepts a completed CI attempt with success or failure: a successful
build can produce valid output while the stale-distribution check fails. Failed
builds never reach collection. Missing output for any affected package blocks
the entire commit. Cancelled, superseded and stale-head runs cannot publish.

Workflow identity comes from the writer caller at its default-branch revision.
Its workflow_run filter must resolve to one exact pull_request workflow path.
Author, same-repository branch, default target branch, open PR and current head
are rechecked before committing. Artifacts are treated as bytes, never executed.
Every path and package payload is validated; stale chunks are deleted only
within the trusted allowlist. One atomic commit covers all affected packages.

Partial reruns cannot reuse earlier-attempt artifacts. If output is missing or
expired, rerun all CI jobs. Collection retains artifacts for one day by default.
A closed or updated PR is skipped. Conflicting writes fail without force-pushing.
For token or commit failures, check App installation, permissions and repository
rules. No PAT fallback is used.

The combined JSON payload defaults to 20 MiB (configurable up to 128 MiB), with
at most 1,000 regular files and 50 MiB per file. Symlinks, executable distribution
files and truncated API listings are rejected. Changes above 20 MiB use Git blob
uploads and a guarded non-forced branch update; that API does not automatically
sign commits. Account for signature rules before enabling large artifacts.

See [ADR 0002](../../docs/adr/0002-audit-action-dependency-distributions.md).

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
    uses: hoverkraft-tech/ci-github-common/.github/workflows/action-distributions.yml@090e43bce59e58fdb6b7a768a4b003a922ea7ebf # 6.0.0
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

      # Artifact name prefix shared with CI collection. Run attempt and package identity are appended automatically.
      # Default: `action-distributions`
      artifact-name: action-distributions

      # Build script name used to discover eligible packages; this workflow never runs it.
      # Default: `build`
      build-script: build

      # Maximum serialized artifact size in MiB (integer from 1 to 128). Applied to all affected packages together.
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
| **`artifact-name`**        | Artifact name prefix shared with CI collection. Run attempt and package identity are appended automatically.                                                                                               | **false**    | **string** | `action-distributions`                   |
| **`build-script`**         | Build script name used to discover eligible packages; this workflow never runs it.                                                                                                                         | **false**    | **string** | `build`                                  |
| **`max-artifact-size`**    | Maximum serialized artifact size in MiB (integer from 1 to 128). Applied to all affected packages together.                                                                                                | **false**    | **number** | `20`                                     |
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
