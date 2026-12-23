<!-- header:start -->

# GitHub Reusable Workflow: Publish CI reports

<div align="center">
  <img src="../logo.svg" width="60px" align="center" alt="Publish CI reports" />
</div>

---

<!-- header:end -->
<!-- overview:start -->

## Overview

Use your language's test and lint actions, then call
`publish-ci-reports.yml` once after all producer jobs. The language actions
validate and upload reports automatically. No artifact IDs or report inventories
need to be forwarded.

Language `continuous-integration.yml` workflows only orchestrate checks. Their
lint and test actions own report validation and artifact upload. These workflows
accept execution settings, such as the command and coverage collection;
publication destinations, credentials and write permissions belong to the outer
`publish-ci-reports.yml` call below.

The workflow prepares one report artifact, uploads the selected coverage
destinations in parallel, then publishes one final summary and comment. GitHub
coverage uses one upload per measured language; external providers receive the
merged repository report. Upload failures appear in the final report and fail
the reporting workflow. Other uploads continue so one provider cannot cancel
another. The matrix and file paths are derived automatically from the reports.

## Consumer workflow

Define the actual checks once in a local reusable workflow, for example
`.github/workflows/ci-checks.yml`. Export GitHub's complete job results:

```yaml
name: CI checks
on:
  workflow_call:
    outputs:
      job-results:
        description: Every check result, supplied automatically by GitHub.
        value: ${{ toJSON(jobs) }}
permissions: {}
jobs:
  tests:
    uses: hoverkraft-tech/ci-github-nodejs/.github/workflows/continuous-integration.yml@3dd979fbf23d337919b7ff1d97148ecb54d94cae # 5.0.0
    permissions:
      actions: read
      contents: read
      packages: read
      security-events: write
```

The outer CI workflow calls the group, publishes its reports and checks both
outcomes. New jobs belong in `ci-checks.yml`; these dependencies stay unchanged:

```yaml
jobs:
  checks:
    uses: ./.github/workflows/ci-checks.yml
    permissions:
      actions: read
      contents: read
      packages: read
      security-events: write
  reports:
    needs: checks
    if: always()
    uses: hoverkraft-tech/ci-github-common/.github/workflows/publish-ci-reports.yml@52308636747698203fee514dbb4e74a7a716be77 # 7.0.0
    permissions:
      actions: read
      contents: read
      pull-requests: write
      security-events: write
      code-quality: write
      id-token: write
    with:
      job-results: ${{ needs.checks.outputs.job-results || toJSON(needs) }}
  complete:
    needs: [checks, reports]
    if: always()
    uses: hoverkraft-tech/ci-github-common/.github/workflows/check-jobs.yml@52308636747698203fee514dbb4e74a7a716be77 # 7.0.0
    permissions: {}
    with:
      job-results: ${{ toJSON(needs) }}
```

Set the required branch-protection check to the final completion workflow's
`Check jobs` job. GitHub prefixes this name with the caller's job names.
The gate validates every exported group result as well as publication. Intentional
skips use complete job paths, such as `allow-skipped: checks.docs`. Failed tests,
cancellations, invalid group outputs and unexpected skips fail the gate even if
reporting succeeds. Publication remains independent of the completion decision.

Common's [checks](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.github/workflows/__checks.yml) and
[outer CI workflow](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.github/workflows/__shared-ci.yml)
also show this pattern. Common tests publication as part of its own reusable
workflow validation.

## Destinations

| Input                     | Default                  | Supported values                                    |
| ------------------------- | ------------------------ | --------------------------------------------------- |
| `lint-reporters`          | `annotations`, `comment` | `annotations`, `comment`, `code-scanning`           |
| `test-results-reporters`  | `annotations`, `comment` | `annotations`, `comment`                            |
| `test-coverage-reporters` | `auto`                   | `auto`, `github`, `codecov`, `coveralls`, `comment` |

Select multiple values on separate lines. An empty string disables that
category's additional destinations. The consolidated overview remains available.
The final publication job writes the Actions summary and updates one PR comment
for the calling workflow, independently of the selected coverage provider.
Expand a failed validator or test to see its diagnostic, source location and
trace when supplied. Project results, skipped and flaky tests, coverage and
workflow jobs have separate collapsed sections. To omit lint or test diagnostics
from PRs, remove `comment` from that category. The Actions summary includes
all categories. Large reports prioritize failures and link to the artifacts.
Read-only forks receive summaries and annotations; PR comments require write access.

Coverage `auto` uses GitHub Code Quality when available and falls back to the
comment when no external provider is selected.
Codecov or Coveralls takes precedence over `comment` for coverage. The PR
overview names the provider and links to the Actions summary. Lint and test
details are independent. With GitHub alone, `comment` can also show coverage.
Explicit `github` fails if native publication is unavailable.
Native uploads currently support JavaScript, TypeScript, Go, Python and PHP,
grouping all projects of each language in one upload. Native processing still
needs live Enterprise Cloud acceptance before an enterprise rollout.

Codecov and Coveralls use their maintained upload actions.
Common does not modify provider settings or delete their existing comments.
Codecov uses OIDC unless the optional `codecov-token` secret is supplied.
Service-side comparisons remain owned by the selected service. The overview
labels its values as merged producer measurements calculated by ReportGenerator;
external services may count partial lines differently.

## Multiple projects, runtimes and shards

Give independent checks distinct names/projects/variants. Every runtime retains
its detailed test results; run lint and coverage once per project. The latest
attempt replaces the same check during a partial rerun. Reused successful jobs
retain their earlier results from the same run and commit.
Multiple executions of the same check in an attempt keep their detailed results
and share one summary row with a run count. The same artifact cannot be counted twice.

The test runner owns shard merging and coverage thresholds. Prepare one final
coverage measurement after the native merge. ReportGenerator merges coverage
across projects; do not add percentages or invent a repository-wide average.

Reports expire after seven days. Download the workflow artifacts for full native
evidence. Large summaries stay in Actions and the artifact. The `markdown` output
links to the run when the summary would make downstream job inputs too large.

See the [preparation action](../../actions/quality/prepare-ci-reports/README.md)
for supported native formats and custom producers.

### Permissions

- **`actions`**: `read`
- **`code-quality`**: `write`
- **`contents`**: `read`
- **`id-token`**: `write`
- **`pull-requests`**: `write`
- **`security-events`**: `write`

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
name: Publish CI reports
on:
  push:
    branches:
      - main
permissions: {}
jobs:
  publish-ci-reports:
    uses: hoverkraft-tech/ci-github-common/.github/workflows/publish-ci-reports.yml@5a2aa09e1eb17b18a932d2a88625e87e0c966f4b # 8.1.0
    permissions:
      actions: read
      code-quality: write
      contents: read
      id-token: write
      pull-requests: write
      security-events: write
    secrets:
      # Optional Codecov token; otherwise use OIDC.
      codecov-token: ""
    with:
      # JSON needs context for producer status presentation.
      # This input is required.
      job-results: ""

      # Newline-separated `annotations`, `comment` and `code-scanning`. Comment adds diagnostics to the PR overview; empty disables additional destinations.
      # Default: `annotations
      # comment`
      lint-reporters: |-
        annotations
        comment

      # Newline-separated `annotations` and `comment`. Comment adds diagnostics to the PR overview; empty disables additional destinations.
      # Default: `annotations
      # comment`
      test-results-reporters: |-
        annotations
        comment

      # Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto prefers GitHub and falls back to the comment. Codecov or Coveralls suppresses coverage details in the comment even when `comment` is selected.
      # Default: `auto`
      test-coverage-reporters: auto
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

### Workflow Call Inputs

| **Input**                     | **Description**                                                                                                                                                                                                               | **Required** | **Type**   | **Default**                                                                                     |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- | ----------------------------------------------------------------------------------------------- |
| **`job-results`**             | JSON needs context for producer status presentation.                                                                                                                                                                          | **true**     | **string** | -                                                                                               |
| **`lint-reporters`**          | Newline-separated `annotations`, `comment` and `code-scanning`. Comment adds diagnostics to the PR overview; empty disables additional destinations.                                                                          | **false**    | **string** | <!-- textlint-disable --><pre lang="text">annotations&#13;comment</pre><!-- textlint-enable --> |
| **`test-results-reporters`**  | Newline-separated `annotations` and `comment`. Comment adds diagnostics to the PR overview; empty disables additional destinations.                                                                                           | **false**    | **string** | <!-- textlint-disable --><pre lang="text">annotations&#13;comment</pre><!-- textlint-enable --> |
| **`test-coverage-reporters`** | Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto prefers GitHub and falls back to the comment. Codecov or Coveralls suppresses coverage details in the comment even when `comment` is selected. | **false**    | **string** | `auto`                                                                                          |

<!-- inputs:end -->
<!-- outputs:start -->

## Outputs

| **Output**        | **Description**                                                                         |
| ----------------- | --------------------------------------------------------------------------------------- |
| **`markdown`**    | Consolidated summary or a link for large reports, including coverage delivery failures. |
| **`artifact-id`** | Published summary and coverage artifact ID.                                             |

<!-- outputs:end -->
<!-- badges:start -->

[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)
[![Continuous Integration](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml/badge.svg)](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml)

<!-- badges:end -->
<!-- secrets:start -->

## Secrets

| **Secret**          | **Description**                             | **Required** |
| ------------------- | ------------------------------------------- | ------------ |
| **`codecov-token`** | Optional Codecov token; otherwise use OIDC. | **false**    |

<!-- secrets:end -->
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
