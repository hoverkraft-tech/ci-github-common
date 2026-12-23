<!-- header:start -->

# ![Icon](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJmZWF0aGVyIGZlYXRoZXItZ2l0LXB1bGwtcmVxdWVzdCIgY29sb3I9ImJsdWUiPjxjaXJjbGUgY3g9IjE4IiBjeT0iMTgiIHI9IjMiPjwvY2lyY2xlPjxjaXJjbGUgY3g9IjYiIGN5PSI2IiByPSIzIj48L2NpcmNsZT48cGF0aCBkPSJNMTMgNmgzYTIgMiAwIDAgMSAyIDJ2NyI+PC9wYXRoPjxsaW5lIHgxPSI2IiB5MT0iOSIgeDI9IjYiIHkyPSIyMSI+PC9saW5lPjwvc3ZnPg==) GitHub Action: Create and merge Pull Request

<div align="center">
  <img src="../../.github/logo.svg" width="60px" align="center" alt="Create and merge Pull Request" />
</div>

---

<!-- header:end -->

<!-- jscpd:ignore-start -->

<!-- badges:start -->

[![Marketplace](https://img.shields.io/badge/Marketplace-create--and--merge--pull--request-blue?logo=github-actions)](https://github.com/marketplace/actions/create-and-merge-pull-request)
[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)
[![Continuous Integration](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml/badge.svg)](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml)

<!-- badges:end -->

<!-- jscpd:ignore-end -->

<!-- overview:start -->

## Overview

Action to create and merge Pull Request.
Set GitHub Actions bot as author, then merge the created commit with the configured strategy.
Run generation and validation before calling this action. It attempts the merge immediately;
it does not wait for the pull request's CI or enable GitHub's optional auto-merge feature.
Administrator bypass is enabled by default. Set bypass-branch-protection to false to request a normal merge.
A pull request head change after creation prevents the merge.

To use the built-in token, allow GitHub Actions to create pull requests in the
[repository settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository).
To use a GitHub App, install it on this repository with write access to contents and pull requests.

<!-- overview:end -->

<!-- usage:start -->

## Usage

```yaml
- uses: hoverkraft-tech/ci-github-common/actions/create-and-merge-pull-request@e0ea80d168caa4f3dc587cc957e0e4bd086ee33e # 8.1.1
  with:
    # GitHub token for creating and merging pull request (permissions contents: write and pull-requests: write).
    # See https://github.com/peter-evans/create-pull-request#action-inputs.
    #
    # Default: `${{ github.token }}`
    github-token: ${{ github.token }}

    # Client ID of the installed GitHub App. Set it with `github-app-key` to create a token scoped to this repository.
    # The App token takes precedence over `github-token` for both PR creation and merge.
    github-app-client-id: ""

    # Private key of the GitHub App. Pass the PEM contents from a secret together with `github-app-client-id`.
    github-app-key: ""

    # The pull request branch name
    # This input is required.
    branch: ""

    # The pull request title and, for merge/squash merges, the merged commit title
    # This input is required.
    title: ""

    # The pull request body
    # This input is required.
    body: ""

    # The commit message for the pull request and, for merge/squash merges, the merged commit body
    # This input is required.
    commit-message: ""

    # Newline-separated paths to include in the commit, forwarded to peter-evans/create-pull-request.
    # Empty includes all changes. Use this to restrict generated updates to their intended files.
    add-paths: ""

    # Request administrator merge privileges with --admin. Requires a token allowed to bypass the repository's rules.
    # This can bypass required reviews, status checks and merge queues. The expected PR head is still checked.
    #
    # Default: `true`
    bypass-branch-protection: "true"

    # Merge strategy for the created pull request.
    # Valid values: `merge`, `rebase`, `squash`.
    #
    # Default: `rebase`
    merge-method: rebase
```

<!-- usage:end -->

<!-- inputs:start -->

## Inputs

| **Input**                      | **Description**                                                                                                  | **Required** | **Default**           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------ | --------------------- |
| **`github-token`**             | GitHub token for creating and merging pull request (permissions contents: write and pull-requests: write).       | **false**    | `${{ github.token }}` |
|                                | See <https://github.com/peter-evans/create-pull-request#action-inputs>.                                          |              |                       |
| **`github-app-client-id`**     | Client ID of the installed GitHub App. Set it with `github-app-key` to create a token scoped to this repository. | **false**    | -                     |
|                                | The App token takes precedence over `github-token` for both PR creation and merge.                               |              |                       |
| **`github-app-key`**           | Private key of the GitHub App. Pass the PEM contents from a secret together with `github-app-client-id`.         | **false**    | -                     |
| **`branch`**                   | The pull request branch name                                                                                     | **true**     | -                     |
| **`title`**                    | The pull request title and, for merge/squash merges, the merged commit title                                     | **true**     | -                     |
| **`body`**                     | The pull request body                                                                                            | **true**     | -                     |
| **`commit-message`**           | The commit message for the pull request and, for merge/squash merges, the merged commit body                     | **true**     | -                     |
| **`add-paths`**                | Newline-separated paths to include in the commit, forwarded to peter-evans/create-pull-request.                  | **false**    | -                     |
|                                | Empty includes all changes. Use this to restrict generated updates to their intended files.                      |              |                       |
| **`bypass-branch-protection`** | Request administrator merge privileges with --admin. Requires a token allowed to bypass the repository's rules.  | **false**    | `true`                |
|                                | This can bypass required reviews, status checks and merge queues. The expected PR head is still checked.         |              |                       |
| **`merge-method`**             | Merge strategy for the created pull request.                                                                     | **false**    | `rebase`              |
|                                | Valid values: `merge`, `rebase`, `squash`.                                                                       |              |                       |

<!-- inputs:end -->

<!-- jscpd:ignore-start -->

<!-- secrets:start -->
<!-- secrets:end -->

<!-- jscpd:ignore-end -->

<!-- outputs:start -->

## Outputs

| **Output**       | **Description**                                             |
| ---------------- | ----------------------------------------------------------- |
| **`merged-ref`** | The fully qualified ref updated by the merge.               |
| **`merged-sha`** | The commit SHA at the merged ref after the merge completes. |

<!-- outputs:end -->

<!-- examples:start -->
<!-- examples:end -->

<!-- jscpd:ignore-start -->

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

<!-- jscpd:ignore-end -->
