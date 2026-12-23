<!-- header:start -->

# ![Icon](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJmZWF0aGVyIGZlYXRoZXItZmlsZS10ZXh0IiBjb2xvcj0iYmx1ZSI+PHBhdGggZD0iTTE0IDJINmEyIDIgMCAwIDAtMiAydjE2YTIgMiAwIDAgMCAyIDJoMTJhMiAyIDAgMCAwIDItMlY4eiI+PC9wYXRoPjxwb2x5bGluZSBwb2ludHM9IjE0IDIgMTQgOCAyMCA4Ij48L3BvbHlsaW5lPjxsaW5lIHgxPSIxNiIgeTE9IjEzIiB4Mj0iOCIgeTI9IjEzIj48L2xpbmU+PGxpbmUgeDE9IjE2IiB5MT0iMTciIHgyPSI4IiB5Mj0iMTciPjwvbGluZT48cG9seWxpbmUgcG9pbnRzPSIxMCA5IDkgOSA4IDkiPjwvcG9seWxpbmU+PC9zdmc+) GitHub Action: Prepare CI reports

<div align="center">
  <img src="../../../.github/logo.svg" width="60px" align="center" alt="Prepare CI reports" />
</div>

---

<!-- header:end -->
<!-- badges:start -->

[![Marketplace](https://img.shields.io/badge/Marketplace-prepare--ci--reports-blue?logo=github-actions)](https://github.com/marketplace/actions/prepare-ci-reports)
[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![License](https://img.shields.io/github/license/hoverkraft-tech/ci-github-common)](http://choosealicense.com/licenses/mit/)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/hoverkraft-tech/ci-github-common/blob/main/CONTRIBUTING.md)
![GitHub Verified Creator](https://img.shields.io/badge/GitHub-Verified%20Creator-4493F8?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSJyZ2IoNjgsIDE0NywgMjQ4KSI+CiAgPHBhdGggZD0ibTkuNTg1LjUyLjkyOS42OGMuMTUzLjExMi4zMzEuMTg2LjUxOC4yMTVsMS4xMzguMTc1YTIuNjc4IDIuNjc4IDAgMCAxIDIuMjQgMi4yNGwuMTc0IDEuMTM5Yy4wMjkuMTg3LjEwMy4zNjUuMjE1LjUxOGwuNjguOTI4YTIuNjc3IDIuNjc3IDAgMCAxIDAgMy4xN2wtLjY4LjkyOGExLjE3NCAxLjE3NCAwIDAgMC0uMjE1LjUxOGwtLjE3NSAxLjEzOGEyLjY3OCAyLjY3OCAwIDAgMS0yLjI0MSAyLjI0MWwtMS4xMzguMTc1YTEuMTcgMS4xNyAwIDAgMC0uNTE4LjIxNWwtLjkyOC42OGEyLjY3NyAyLjY3NyAwIDAgMS0zLjE3IDBsLS45MjgtLjY4YTEuMTc0IDEuMTc0IDAgMCAwLS41MTgtLjIxNUwzLjgzIDE0LjQxYTIuNjc4IDIuNjc4IDAgMCAxLTIuMjQtMi4yNGwtLjE3NS0xLjEzOGExLjE3IDEuMTcgMCAwIDAtLjIxNS0uNTE4bC0uNjgtLjkyOGEyLjY3NyAyLjY3NyAwIDAgMSAwLTMuMTdsLjY4LS45MjhjLjExMi0uMTUzLjE4Ni0uMzMxLjIxNS0uNTE4bC4xNzUtMS4xNGEyLjY3OCAyLjY3OCAwIDAgMSAyLjI0LTIuMjRsMS4xMzktLjE3NWMuMTg3LS4wMjkuMzY1LS4xMDMuNTE4LS4yMTVsLjkyOC0uNjhhMi42NzcgMi42NzcgMCAwIDEgMy4xNyAwWk03LjMwMyAxLjcyOGwtLjkyNy42OGEyLjY3IDIuNjcgMCAwIDEtMS4xOC40ODlsLTEuMTM3LjE3NGExLjE3OSAxLjE3OSAwIDAgMC0uOTg3Ljk4N2wtLjE3NCAxLjEzNmEyLjY3NyAyLjY3NyAwIDAgMS0uNDg5IDEuMThsLS42OC45MjhhMS4xOCAxLjE4IDAgMCAwIDAgMS4zOTRsLjY4LjkyN2MuMjU2LjM0OC40MjQuNzUzLjQ4OSAxLjE4bC4xNzQgMS4xMzdjLjA3OC41MDkuNDc4LjkwOS45ODcuOTg3bDEuMTM2LjE3NGEyLjY3IDIuNjcgMCAwIDEgMS4xOC40ODlsLjkyOC42OGMuNDE0LjMwNS45NzkuMzA1IDEuMzk0IDBsLjkyNy0uNjhhMi42NyAyLjY3IDAgMCAxIDEuMTgtLjQ4OWwxLjEzNy0uMTc0YTEuMTggMS4xOCAwIDAgMCAuOTg3LS45ODdsLjE3NC0xLjEzNmEyLjY3IDIuNjcgMCAwIDEgLjQ4OS0xLjE4bC42OC0uOTI4YTEuMTc2IDEuMTc2IDAgMCAwIDAtMS4zOTRsLS42OC0uOTI3YTIuNjg2IDIuNjg2IDAgMCAxLS40ODktMS4xOGwtLjE3NC0xLjEzN2ExLjE3OSAxLjE3OSAwIDAgMC0uOTg3LS45ODdsLTEuMTM2LS4xNzRhMi42NzcgMi42NzcgMCAwIDEtMS4xOC0uNDg5bC0uOTI4LS42OGExLjE3NiAxLjE3NiAwIDAgMC0xLjM5NCAwWk0xMS4yOCA2Ljc4bC0zLjc1IDMuNzVhLjc1Ljc1IDAgMCAxLTEuMDYgMEw0LjcyIDguNzhhLjc1MS43NTEgMCAwIDEgLjAxOC0xLjA0Mi43NTEuNzUxIDAgMCAxIDEuMDQyLS4wMThMNyA4Ljk0bDMuMjItMy4yMmEuNzUxLjc1MSAwIDAgMSAxLjA0Mi4wMTguNzUxLjc1MSAwIDAgMSAuMDE4IDEuMDQyWiI+PC9wYXRoPgo8L3N2Zz4K)
[![Continuous Integration](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml/badge.svg)](https://github.com/hoverkraft-tech/ci-github-common/actions/workflows/__main-ci.yml)

<!-- badges:end -->
<!-- overview:start -->

## Overview

Validate and normalize test, lint and coverage reports for consolidated publication.

Convert supported native reports with upstream tools and retain one artifact.
Language actions call this after their command, including failures.
See the [publication workflow](../../../.github/workflows/publish-ci-reports.md)
for destinations, permissions, summaries and comments.

## Custom commands

Run the command in its normal workflow step and prepare its reports afterwards.
Use a fresh directory owned by that execution. The preparation step still runs
when the command fails, so diagnostic reports remain available.

```yaml
- id: report-directory
  shell: bash
  run: echo "path=$(mktemp -d "$RUNNER_TEMP/integration-reports.XXXXXX")" >> "$GITHUB_OUTPUT"
- id: integration
  working-directory: application
  env:
    CI_REPORTS_DIR: ${{ steps.report-directory.outputs.path }}
  run: ./scripts/integration-tests
- uses: hoverkraft-tech/ci-github-common/actions/quality/prepare-ci-reports@52308636747698203fee514dbb4e74a7a716be77 # 7.0.0
  if: ${{ !cancelled() && steps.report-directory.outcome == 'success' }}
  with:
    directory: ${{ steps.report-directory.outputs.path }}
    outcome: ${{ steps.integration.outcome }}
    definition: |
      {
        "name": "Integration tests",
        "project": "application",
        "reports": [{"kind": "test"}]
      }
- name: Clean integration report directory
  if: ${{ always() && steps.report-directory.outputs.path != '' }}
  env:
    REPORT_DIRECTORY: ${{ steps.report-directory.outputs.path }}
  run: rm -rf -- "$REPORT_DIRECTORY"
```

Write supported native outputs under `CI_REPORTS_DIR`. Required missing, malformed
or empty reports fail the producer. Selected native files and valid converted
results are retained after failures; unrelated files are not uploaded.

## Provider action contract

The provider owns command execution. After the command, including failure,
call `actions/quality/prepare-ci-reports` with:

- `directory`: the fresh directory populated by this command, if it writes reports.
- `outcome`: the command's actual step outcome.
- `definition`: JSON containing `name`, repository-relative `project`, optional
  `variant`, and `reports` selectors.

```json
{
  "name": "Python tests",
  "project": "services/api",
  "variant": { "runtime": "3.14" },
  "reports": [{ "kind": "test" }, { "kind": "coverage", "language": "Python" }]
}
```

The language action declares required kinds, not filenames. Preparation discovers
supported JSON, XML, SARIF and LCOV reports recursively in the command's fresh
directory. A combined Jest/Vitest report supplies tests and coverage and is
retained once. Missing required kinds or malformed report files fail preparation;
other valid evidence remains available. Coverage HTML and other ancillary outputs
are ignored. The publisher receives the same normalized artifact contract.

For a lint or test command that only returns an exit code, omit `directory`
and declare `"reports": [{"kind": "lint", "optional": true}]` or the equivalent
for `test`. The report shows the command outcome with a dash for unavailable
counts. A failed command still fails the job. When a directory is supplied,
optional reports are validated if present.

A custom producer may use a `pattern` to narrow selection, relative to its fresh
directory, or a `format` for another Reviewdog-supported format. Those are provider
implementation details, not language workflow inputs. Paths cannot escape through
traversal or symlinks. Each selected file must be nonempty and at most 100 MiB.
Source paths for tests and lint are resolved inside the checkout. A
`path-mapping` object can map container prefixes to repository-relative paths;
prebuilt source must match the workflow commit.

| Evidence | Supported inputs                                                                                             | Maintained conversion                                         |
| -------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Tests    | JUnit, CTRF, Jest/Vitest JSON                                                                                | JUnit-to-CTRF, Jest JUnit reporter and CTRF schema validation |
| Lint     | SARIF, Checkstyle, ESLint JSON, named Reviewdog formats                                                      | Reviewdog and its ESLint RDJSON formatter                     |
| Coverage | Cobertura, LCOV, Clover and ReportGenerator-supported coverage XML; Istanbul JSON or Jest/Vitest coverageMap | ReportGenerator and Istanbul                                  |

Astro diagnostics use a Reviewdog errorformat. The native Super-Linter Markdown
summary is retained directly; Super-Linter continues to own its annotations.
CodeQL keeps its own code-scanning results.

A Jest/Vitest JSON file containing `coverageMap` can be selected for both
tests and coverage. Clover supplies coverage, not test outcomes. Go's provider
uses gocover-cobertura to convert its native profile before normalization.

The uploaded artifact contains a small `report.json` manifest, normalized CTRF
and Reviewdog JSON, normalized coverage, and selected native evidence. The
publisher consumes these standard outputs without reparsing native formats.
Normalized coverage uses repository-relative file identities so files with the
same basename in different projects remain separate when merged.

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
- uses: hoverkraft-tech/ci-github-common/actions/quality/prepare-ci-reports@5a2aa09e1eb17b18a932d2a88625e87e0c966f4b # 8.1.0
  with:
    # Fresh report directory populated by the producer command. Omit only for checks without report files.
    directory: ""

    # JSON name, project, variant and required report kinds, with optional coverage language. Supported native files are discovered automatically; a pattern can narrow selection for custom producers.
    # This input is required.
    definition: ""

    # Actual producer command outcome (success, failure or cancelled).
    # This input is required.
    outcome: ""
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

| **Input**        | **Description**                                                                                                                                                                                   | **Required** | **Default** |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ----------- |
| **`directory`**  | Fresh report directory populated by the producer command. Omit only for checks without report files.                                                                                              | **false**    | -           |
| **`definition`** | JSON name, project, variant and required report kinds, with optional coverage language. Supported native files are discovered automatically; a pattern can narrow selection for custom producers. | **true**     | -           |
| **`outcome`**    | Actual producer command outcome (success, failure or cancelled).                                                                                                                                  | **true**     | -           |

<!-- inputs:end -->
<!-- secrets:start -->
<!-- secrets:end -->
<!-- outputs:start -->

## Outputs

| **Output**        | **Description**                                                           |
| ----------------- | ------------------------------------------------------------------------- |
| **`artifact-id`** | Report artifact ID, discovered automatically by the publication workflow. |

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
