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
    uses: hoverkraft-tech/ci-github-nodejs/.github/workflows/continuous-integration.yml@36be3d131d95b6a0987a8819b7846f52369b8aac # PR #624 (unreleased)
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
    uses: hoverkraft-tech/ci-github-common/.github/workflows/publish-ci-reports.yml@a57403ecded4ed077dc24a6574953f7c46e69224 # PR #683 (unreleased)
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
    uses: hoverkraft-tech/ci-github-common/.github/workflows/check-jobs.yml@a4afe51a04cd4fcb7189f0f6e91ec479649af06f # PR #683 (unreleased)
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

Common's [checks](__checks.yml) and [outer CI workflow](__shared-ci.yml) also show
this pattern. Common additionally checks its native-report bridge and publication
integration test, which are part of its own reusable workflow validation.

## Destinations

| Input                     | Default       | Supported values                                    |
| ------------------------- | ------------- | --------------------------------------------------- |
| `lint-reporters`          | `annotations` | `annotations`, `comment`, `code-scanning`           |
| `test-results-reporters`  | `annotations` | `annotations`, `comment`                            |
| `test-coverage-reporters` | `auto`        | `auto`, `github`, `codecov`, `coveralls`, `comment` |

Select multiple values on separate lines. An empty string disables that
category's additional destinations. The consolidated overview remains available.
The final publication job writes the Actions summary and updates one PR comment
for the calling workflow, independently of the selected coverage provider.
Tests, lint and coverage have separate sections. Failed checks and incomplete
evidence stay visible; successful checks are collapsed. The Actions summary
includes all diagnostics. Selecting `comment` adds that category's diagnostics
or coverage measurements to the compact PR overview.
Read-only forks receive summaries and annotations; PR comments require write access.

Coverage `auto` uses GitHub Code Quality when available and falls back to the
comment when no external provider is selected. With Codecov or Coveralls,
their coverage comment can stay enabled while Common reports tests and lint.
Select `comment` explicitly to include coverage alongside any provider.
Explicit `github` fails if native publication is unavailable.
Native uploads currently support JavaScript, TypeScript, Go, Python and PHP,
grouping all projects of each language in one upload. Native processing still
needs live Enterprise Cloud acceptance before an enterprise rollout.

Codecov and Coveralls use their maintained upload actions and can be combined
with `comment`. To include coverage in Common's comment without duplication,
disable the provider's additional comment: set `comment: false` in `codecov.yml`
([Codecov documentation](https://docs.codecov.com/docs/pull-request-comments)),
or turn off [Coveralls' Leave comments setting](https://docs.coveralls.io/app-notifications#pull-request-comments).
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
evidence. The summary links to the originating workflow run.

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
    uses: hoverkraft-tech/ci-github-common/.github/workflows/publish-ci-reports.yml@a57403ecded4ed077dc24a6574953f7c46e69224 # feat/native-github-coverage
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
      # Default: `annotations`
      lint-reporters: annotations

      # Newline-separated `annotations` and `comment`. Comment adds diagnostics to the PR overview; empty disables additional destinations.
      # Default: `annotations`
      test-results-reporters: annotations

      # Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto uses GitHub when available and falls back to the comment without an external provider. Comment explicitly includes coverage alongside any provider.
      # Default: `auto`
      test-coverage-reporters: auto
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

### Workflow Call Inputs

| **Input**                     | **Description**                                                                                                                                                                                                                    | **Required** | **Type**   | **Default**   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- | ------------- |
| **`job-results`**             | JSON needs context for producer status presentation.                                                                                                                                                                               | **true**     | **string** | -             |
| **`lint-reporters`**          | Newline-separated `annotations`, `comment` and `code-scanning`. Comment adds diagnostics to the PR overview; empty disables additional destinations.                                                                               | **false**    | **string** | `annotations` |
| **`test-results-reporters`**  | Newline-separated `annotations` and `comment`. Comment adds diagnostics to the PR overview; empty disables additional destinations.                                                                                                | **false**    | **string** | `annotations` |
| **`test-coverage-reporters`** | Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto uses GitHub when available and falls back to the comment without an external provider. Comment explicitly includes coverage alongside any provider. | **false**    | **string** | `auto`        |

<!-- inputs:end -->
<!-- outputs:start -->

## Outputs

| **Output**        | **Description**                                                    |
| ----------------- | ------------------------------------------------------------------ |
| **`markdown`**    | Consolidated report summary, including coverage delivery failures. |
| **`artifact-id`** | Published summary and coverage artifact ID.                        |

<!-- outputs:end -->
<!-- badges:start -->

[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)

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
<!-- contributing:end -->
<!-- security:start -->
<!-- security:end -->
<!-- license:start -->
<!-- license:end -->
<!-- generated:start -->

---

This documentation was automatically generated by [CI Dokumentor](https://github.com/hoverkraft-tech/ci-dokumentor).

<!-- generated:end -->
