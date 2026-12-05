<!-- header:start -->

# ![Icon](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJmZWF0aGVyIGZlYXRoZXItcGFja2FnZSIgY29sb3I9ImJsdWUiPjxsaW5lIHgxPSIxNi41IiB5MT0iOS40IiB4Mj0iNy41IiB5Mj0iNC4yMSI+PC9saW5lPjxwYXRoIGQ9Ik0yMSAxNlY4YTIgMiAwIDAgMC0xLTEuNzNsLTctNGEyIDIgMCAwIDAtMiAwbC03IDRBMiAyIDAgMCAwIDMgOHY4YTIgMiAwIDAgMCAxIDEuNzNsNyA0YTIgMiAwIDAgMCAyIDBsNy00QTIgMiAwIDAgMCAyMSAxNnoiPjwvcGF0aD48cG9seWxpbmUgcG9pbnRzPSIzLjI3IDYuOTYgMTIgMTIuMDEgMjAuNzMgNi45NiI+PC9wb2x5bGluZT48bGluZSB4MT0iMTIiIHkxPSIyMi4wOCIgeDI9IjEyIiB5Mj0iMTIiPjwvbGluZT48L3N2Zz4=) GitHub Action: Action distributions

<div align="center">
  <img src="../../.github/logo.svg" width="60px" align="center" alt="Action distributions" />
</div>

---

<!-- header:end -->
<!-- badges:start -->

[![Marketplace](https://img.shields.io/badge/Marketplace-action--distributions-blue?logo=github-actions)](https://github.com/marketplace/actions/action-distributions)
[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)

<!-- badges:end -->
<!-- overview:start -->

## Overview

Collect already-built Node.js action distributions or commit them using validated PR policy.
Normal CI calls `collect` after a successful build, before checking committed output.
It uploads one artifact per package and run attempt, using actions/upload-artifact.
Collection never installs dependencies or executes package scripts.

The [reusable workflow](../../.github/workflows/action-distributions.md) owns the
trusted writer: it validates the originating CI run, downloads affected packages
and commits their output together. It never checks out or executes PR code.
`discover` exposes package discovery for workflows that need it.

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
- uses: hoverkraft-tech/ci-github-common/actions/action-distributions@26f3d6878844ec53849eec6ac75af8d14ea402e9 # 5.0.0
  with:
    # Operation to execute (discover, collect, prepare-commit or commit).
    # This input is required.
    operation: ""

    # Newline-separated package directories or glob patterns (`*`, `**`, `?`). Empty discovers root and `actions/**` packages with an action manifest and a build script. Collection requires one literal directory.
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

    # Artifact name prefix. Run attempt and package identity are appended automatically. Use the same value for collection and commit.
    # Default: `action-distributions`
    artifact-name: action-distributions

    # Build script name used to discover eligible packages; this action never runs it.
    # Default: `build`
    build-script: build

    # Retention for uploaded artifacts, within the repository policy.
    # Default: `1`
    retention-days: "1"

    # Maximum serialized artifact size in MiB (integer from 1 to 128). The writer also enforces this limit across all selected packages.
    # Default: `20`
    max-artifact-size: "20"

    # Single-line commit headline. Per-author suffixes and a loop-prevention body trailer are appended.
    # Default: `build: regenerate action distributions`
    commit-message: "build: regenerate action distributions"

    # Absolute path of the exact PR head checkout, required for collection.
    # Default: `${{ github.workspace }}`
    workspace: ${{ github.workspace }}

    # Directory for collected or downloaded JSON artifacts.
    # Default: `${{ runner.temp }}/action-distributions`
    artifact-path: ${{ runner.temp }}/action-distributions

    # GitHub token for API calls. Use a read-only token for collection and an App token only for committing.
    # Default: `${{ github.token }}`
    github-token: ${{ github.token }}
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

| **Input**                  | **Description**                                                                                                                                                                                                | **Required** | **Default**                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------- |
| **`operation`**            | Operation to execute (discover, collect, prepare-commit or commit).                                                                                                                                            | **true**     | -                                         |
| **`working-directories`**  | Newline-separated package directories or glob patterns (`*`, `**`, `?`). Empty discovers root and `actions/**` packages with an action manifest and a build script. Collection requires one literal directory. | **false**    | -                                         |
| **`output-directory`**     | Newline-separated generated directories or glob patterns (`*`, `**`, `?`) relative to each package. Patterns select committed directories from the trusted base revision; matches must be non-overlapping.     | **false**    | `dist`                                    |
| **`required-files`**       | Newline-separated files required in every generated directory. Empty accepts any nonempty output.                                                                                                              | **false**    | `index.js`                                |
| **`pull-request-authors`** | JSON array of dependabot, renovate or hoverkraft presets, or objects with login, numeric account ID and optional branch-prefix and commit-message-suffix.                                                      | **false**    | `["dependabot","renovate"]`               |
| **`artifact-name`**        | Artifact name prefix. Run attempt and package identity are appended automatically. Use the same value for collection and commit.                                                                               | **false**    | `action-distributions`                    |
| **`build-script`**         | Build script name used to discover eligible packages; this action never runs it.                                                                                                                               | **false**    | `build`                                   |
| **`retention-days`**       | Retention for uploaded artifacts, within the repository policy.                                                                                                                                                | **false**    | `1`                                       |
| **`max-artifact-size`**    | Maximum serialized artifact size in MiB (integer from 1 to 128). The writer also enforces this limit across all selected packages.                                                                             | **false**    | `20`                                      |
| **`commit-message`**       | Single-line commit headline. Per-author suffixes and a loop-prevention body trailer are appended.                                                                                                              | **false**    | `build: regenerate action distributions`  |
| **`workspace`**            | Absolute path of the exact PR head checkout, required for collection.                                                                                                                                          | **false**    | `${{ github.workspace }}`                 |
| **`artifact-path`**        | Directory for collected or downloaded JSON artifacts.                                                                                                                                                          | **false**    | `${{ runner.temp }}/action-distributions` |
| **`github-token`**         | GitHub token for API calls. Use a read-only token for collection and an App token only for committing.                                                                                                         | **false**    | `${{ github.token }}`                     |

<!-- inputs:end -->
<!-- secrets:start -->
<!-- secrets:end -->
<!-- outputs:start -->

## Outputs

| **Output**                | **Description**                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------- |
| **`working-directories`** | JSON array of package directories selected by discover.                                |
| **`artifact-ids`**        | Comma-separated validated artifact IDs selected by prepare-commit; empty when skipped. |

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

Copyright © 2026 hoverkraft

For more details, see the [license](http://choosealicense.com/licenses/mit/).

<!-- license:end -->
<!-- generated:start -->

---

This documentation was automatically generated by [CI Dokumentor](https://github.com/hoverkraft-tech/ci-dokumentor).

<!-- generated:end -->
