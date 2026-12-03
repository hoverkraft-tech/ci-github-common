<!-- header:start -->

# ![Icon](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJmZWF0aGVyIGZlYXRoZXItYmFyLWNoYXJ0LTIiIGNvbG9yPSJibHVlIj48bGluZSB4MT0iMTgiIHkxPSIyMCIgeDI9IjE4IiB5Mj0iMTAiPjwvbGluZT48bGluZSB4MT0iMTIiIHkxPSIyMCIgeDI9IjEyIiB5Mj0iNCI+PC9saW5lPjxsaW5lIHgxPSI2IiB5MT0iMjAiIHgyPSI2IiB5Mj0iMTQiPjwvbGluZT48L3N2Zz4=) GitHub Action: Publish CI reports

<div align="center">
  <img src="../../../.github/logo.svg" width="60px" align="center" alt="Publish CI reports" />
</div>

---

<!-- header:end -->
<!-- badges:start -->

[![Marketplace](https://img.shields.io/badge/Marketplace-publish--ci--reports-blue?logo=github-actions)](https://github.com/marketplace/actions/publish-ci-reports)
[![Release](https://img.shields.io/github/v/release/hoverkraft-tech/ci-github-common)](https://github.com/hoverkraft-tech/ci-github-common/releases)
[![Stars](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)](https://img.shields.io/github/stars/hoverkraft-tech/ci-github-common?style=social)

<!-- badges:end -->
<!-- overview:start -->

## Overview

Prepare consolidated report files and coverage uploads, and publish lint/test annotations.

Gather normalized reports, publish lint/test annotations, and prepare publication files.
The [publication workflow](../../../.github/workflows/publish-ci-reports.md)
owns coverage uploads and final summary/comment delivery.
Every writable PR gets a compact overview. The comment reporters add category
diagnostics; the Actions summary always retains all details.
Check out the tested source before calling this action; the reusable workflow does so.

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
- uses: hoverkraft-tech/ci-github-common/actions/quality/publish-ci-reports@a57403ecded4ed077dc24a6574953f7c46e69224 # feat/native-github-coverage
  with:
    # JSON needs context used to display producer job outcomes.
    # This input is required.
    job-results: ""

    # Newline-separated `annotations`, `comment` and `code-scanning`. Comment adds lint diagnostics to the PR overview.
    # Default: `annotations`
    lint-reporters: annotations

    # Newline-separated `annotations` and `comment`. Comment adds test diagnostics to the PR overview.
    # Default: `annotations`
    test-results-reporters: annotations

    # Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto uses GitHub when available and falls back to the comment without an external provider. Comment explicitly includes coverage alongside any provider.
    # Default: `auto`
    test-coverage-reporters: auto
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

| **Input**                     | **Description**                                                                                                                                                                                                                    | **Required** | **Default**   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------- |
| **`job-results`**             | JSON needs context used to display producer job outcomes.                                                                                                                                                                          | **true**     | -             |
| **`lint-reporters`**          | Newline-separated `annotations`, `comment` and `code-scanning`. Comment adds lint diagnostics to the PR overview.                                                                                                                  | **false**    | `annotations` |
| **`test-results-reporters`**  | Newline-separated `annotations` and `comment`. Comment adds test diagnostics to the PR overview.                                                                                                                                   | **false**    | `annotations` |
| **`test-coverage-reporters`** | Newline-separated `auto`, `github`, `codecov`, `coveralls` and `comment`. Auto uses GitHub when available and falls back to the comment without an external provider. Comment explicitly includes coverage alongside any provider. | **false**    | `auto`        |

<!-- inputs:end -->
<!-- secrets:start -->
<!-- secrets:end -->
<!-- outputs:start -->

## Outputs

| **Output**            | **Description**                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| **`artifact-id`**     | Artifact containing report Markdown and prepared coverage files.                                   |
| **`coverage-matrix`** | JSON include matrix of selected coverage providers, languages, labels and artifact-relative files. |
| **`upload-coverage`** | Whether the coverage matrix contains uploads.                                                      |
| **`summary-file`**    | Artifact-relative path to the rendered summary.                                                    |
| **`comment-file`**    | Artifact-relative path to the rendered PR comment.                                                 |
| **`comment`**         | Whether this run can publish its PR overview. The workflow checks freshness before publishing.     |
| **`header`**          | Stable comment identity for this workflow.                                                         |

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
