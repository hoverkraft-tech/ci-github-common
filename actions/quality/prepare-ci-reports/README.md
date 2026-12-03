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
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)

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
- uses: hoverkraft-tech/ci-github-common/actions/quality/prepare-ci-reports@d22d9532441a353f54431721affbf3ec7874034b # PR #683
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

The provider owns command execution and a fresh output directory. After the
command, including failure, call `actions/quality/prepare-ci-reports` with:

- `directory`: the directory populated by this command.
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
| Lint     | SARIF, Checkstyle, ESLint JSON, named Reviewdog formats                                                      | Reviewdog and Microsoft's ESLint SARIF formatter              |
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
- uses: hoverkraft-tech/ci-github-common/actions/quality/prepare-ci-reports@d22d9532441a353f54431721affbf3ec7874034b # feat/native-github-coverage
  with:
    # Fresh report directory populated by the producer command.
    # This input is required.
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
| **`directory`**  | Fresh report directory populated by the producer command.                                                                                                                                         | **true**     | -           |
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
<!-- contributing:end -->
<!-- security:start -->
<!-- security:end -->
<!-- license:start -->
<!-- license:end -->
<!-- generated:start -->

---

This documentation was automatically generated by [CI Dokumentor](https://github.com/hoverkraft-tech/ci-dokumentor).

<!-- generated:end -->
