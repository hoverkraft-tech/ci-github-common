<!-- header:start -->

# Continuous Integration - GitHub - Common

<div align="center">
  <img src=".github/logo.svg" width="60px" align="center" alt="hoverkraft-tech/ci-github-common" />
</div>

---

<!-- header:end -->

[![Continuous Integration](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml/badge.svg)](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml)

<!-- badges:start -->

[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)

<!-- badges:end -->

## Overview

Use the [linter](.github/workflows/linter.md) and
[publish CI reports](.github/workflows/publish-ci-reports.md) to review lint,
tests and coverage together. Add [check jobs](.github/workflows/check-jobs.md)
as the final required check for the pipeline.

## Prerequisites

Use GitHub.com and a runner that supports same-repository `$/` references.
Pin external actions and workflows to a reviewed commit SHA.

Grant each job the permissions listed in the workflow or action you call.

<!-- actions:start -->

## Actions

| Action                                                                                 | Description                                                                                                          |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [Action distributions](actions/action-distributions/README.md)                         | Compare or commit action distributions using the ordinary Node.js CI build artifacts.                                |
| [Checkout](actions/checkout/README.md)                                                 | Action to checkout the repository compatible for PRs, issues and push events.                                        |
| [Create and merge Pull Request](actions/create-and-merge-pull-request/README.md)       | Action to create and merge Pull Request.                                                                             |
| [Create or update comment](actions/create-or-update-comment/README.md)                 | Action to create or update comment in pull request or issue.                                                         |
| [Download artifacts](actions/download-artifact/README.md)                              | Download every requested artifact ID with the official artifact SDK.                                                 |
| [Get GitHub Actions bot user](actions/get-github-actions-bot-user/README.md)           | Action to get the GitHub Actions bot user information.                                                               |
| [Get issue number](actions/get-issue-number/README.md)                                 | Action to get Pull request or issue number                                                                           |
| [Get matrix outputs](actions/get-matrix-outputs/README.md)                             | Download matrix outputs from artifacts, because GitHub Action does not handle job outputs for matrix.                |
| [Need fix to Issue](actions/need-fix-to-issue/README.md)                               | Create issues from TODO/FIXME comments, assign the Bug issue type, and close duplicates.                             |
| [Repository owner is organization](actions/repository-owner-is-organization/README.md) | Action to check if the repository owner is an organization.                                                          |
| [Set matrix output](actions/set-matrix-output/README.md)                               | Set matrix output in file to be uploaded as artifacts, because GitHub Action does not handle job outputs for matrix. |
| [Slugify](actions/slugify/README.md)                                                   | Action to slugify a given string value.                                                                              |
| [working directory](actions/working-directory/README.md)                               | Action to resolve and validate a working directory path.                                                             |

### Quality

| Action                                                                       | Description                                                                                   |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [Lint pull request title](actions/quality/lint-pull-request-title/README.md) | Validate the event's pull request title using the checked-out repository's commitlint config. |
| [Prepare CI reports](actions/quality/prepare-ci-reports/README.md)           | Validate and normalize test, lint and coverage reports for consolidated publication.          |
| [Publish CI reports](actions/quality/publish-ci-reports/README.md)           | Prepare consolidated report files and coverage uploads, and publish lint/test annotations.    |

<!-- actions:end -->

<!-- workflows:start -->

## Reusable workflows

| Workflow                                                            | Description                                                                                                 |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [Action distributions](.github/workflows/action-distributions.md)   | Compare or commit distributions produced by normal Node.js CI.                                              |
| [Check jobs](.github/workflows/check-jobs.md)                       | Group checks in a reusable workflow exposing job-results: ${{ toJSON(jobs) }}.                              |
| [Greetings](.github/workflows/greetings.md)                         | Workflow to greet new contributors.                                                                         |
| [Linter](.github/workflows/linter.md)                               | Reusable workflow that performs linting on the codebase.                                                    |
| [Need fix to Issue](.github/workflows/need-fix-to-issue.md)         | Reusable workflow to convert comments requiring fixes (todo, FIXME) to issues.                              |
| [Publish CI reports](.github/workflows/publish-ci-reports.md)       | Use your language's test and lint actions, then call `publish-ci-reports.yml` once after all producer jobs. |
| [Semantic Pull Request](.github/workflows/semantic-pull-request.md) | Validate pull request titles with the repository's commitlint policy.                                       |
| [Mark stale issues and pull requests](.github/workflows/stale.md)   | Reusable workflow to manage stale issues and pull requests.                                                 |

<!-- workflows:end -->

See the [documentation index](docs/README.md) for additional guides or the
[development guide](docs/development/actions.md) for local checks.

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
