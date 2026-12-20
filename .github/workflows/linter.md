<!-- header:start -->

# GitHub Reusable Workflow: Linter

<div align="center">
  <img src="../logo.svg" width="60px" align="center" alt="Linter" />
</div>

---

<!-- header:end -->

<!-- jscpd:ignore-start -->

<!-- badges:start -->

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

Reusable workflow that performs linting on the codebase.
Executes:

- [Hoverkraft Super-Linter](https://github.com/hoverkraft-tech/docker-base-images/tree/main/images/super-linter), shared with local linting.
- [CodeQL](https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning-with-codeql) to analyze the code.
- [Ratchet](https://github.com/sethvargo/ratchet) to check that GitHub Action versions are pinned.

Commitlint is disabled by default for scheduled and manual runs, and for pushes
with no commits (such as creating a tag on an existing commit).
Explicit `linter-env` validator settings take precedence.

Include this workflow job in the outer publish-ci-reports workflow dependencies.
Its report definition identifies the native Super-Linter summary automatically,
regardless of the calling job name. Failed lint runs still retain diagnostics.
Super-Linter saves its native report for the publisher. Only publish-ci-reports
displays the consolidated summary; lint annotations remain available.
CodeQL findings stay in code scanning; Ratchet diagnostics stay in workflow logs.

### Repository settings

Put shared validator switches and file filters in `.github/super-linter.env`.
Use one unquoted `KEY=value` per line. Empty lines and lines beginning with
`#` are ignored. Only `VALIDATE_*`, `FILTER_REGEX_INCLUDE` and
`FILTER_REGEX_EXCLUDE` are accepted. Use `lint-all` to select the Git diff
or the full repository. Values in `linter-env` override the file.

```dotenv
FILTER_REGEX_EXCLUDE=(^|/)docs/generated/
```

Pass the same file to Docker with `--env-file .github/super-linter.env`.

### Commit messages

Super-Linter uses the repository's commitlint configuration and falls back
to the bundled `@hoverkraft/commitlint-config`. Use the same root configuration
for the [Semantic Pull Request workflow](semantic-pull-request.md) and local
`commit-msg` hooks. Install `@commitlint/cli` and the configured presets locally
for the hook. Make any additional presets available to the linting image.

To inspect commitlint warnings, set `LOG_LEVEL=INFO` in `linter-env`. Leave
`ENABLE_COMMITLINT_STRICT_MODE` disabled to keep warnings nonblocking.

### Permissions

- **`actions`**: `read`
- **`contents`**: `read`
- **`packages`**: `read`
- **`security-events`**: `write`
- **`statuses`**: `write`

<!-- overview:end -->

### Shared linting image

Super-Linter runs in the [Hoverkraft image](https://github.com/hoverkraft-tech/docker-base-images/tree/main/images/super-linter).
The image owns toolchain selection, Kubernetes schema defaults, and fallback
commitlint rules. Use the same image release for local linting to share
these defaults and the bundled linter versions.

The local Dockerfile and workflow pin the same image release and SHA256 digest.
Update both references together when updating the image: Dependabot updates Dockerfiles but
[does not update `docker://` workflow references](https://github.com/dependabot/dependabot-core/issues/8362).

Values in `linter-env` override the toolchain inputs and image defaults. An empty
`VALIDATE_JAVASCRIPT_TOOLCHAIN` or `VALIDATE_PYTHON_TOOLCHAIN` value disables the
corresponding automatic toolchain exclusions. `VALIDATE_GIT_COMMITLINT=false`
disables commitlint. With toolchain selectors enabled, explicit `true` keeps it
enabled without restricting the other validators. Set both selectors to empty
strings to use Super-Linter's native `VALIDATE_*=true` allowlist, including
commitlint. Do not mix `true` and `false` validator flags in that mode.

CI uses Git change detection according to `lint-all` and publishes GitHub
summaries. Scheduled (`schedule`) and manual (`workflow_dispatch`) runs disable
commitlint by default because these events do not provide a commit range.
Explicit `linter-env` validator settings take precedence.
Local runs use filesystem discovery by default. The workflow also
installs project dependencies when `package.json` declares Prettier plugins;
install those dependencies before running the image locally.

### GitHub Actions Pinning

**Tips:** To ensure that all GitHub Actions used in your workflows are pinned to a specific version,
you can use the [Ratchet](https://github.com/sethvargo/ratchet) tool integrated into this workflow.

```sh
docker run -it --rm -v "${PWD}:${PWD}" -w "${PWD}" -u $(id -u):$(id -g) \
  --env GITHUB_TOKEN=$(gh auth token) \
  ghcr.io/sethvargo/ratchet:latest \
  lint ".github/workflows/file-to-lint.yml"
```

<!-- usage:start -->

## Usage

```yaml
name: Linter
on:
  push:
    branches:
      - main
permissions: {}
jobs:
  linter:
    uses: hoverkraft-tech/ci-github-common/.github/workflows/linter.yml@8a59f38999bcf4993b2edcaa43522d5d3d39078f # 7.0.2
    permissions:
      actions: read
      contents: read
      packages: read
      security-events: write
      statuses: write
    secrets:
      # Token for marking the status of linter run in the Checks section.
      # See https://github.com/super-linter/super-linter#how-to-use.
      # Default GITHUB_TOKEN.
      github-token: ""
    with:
      # JSON array of runner(s) to use.
      # See https://docs.github.com/en/actions/using-jobs/choosing-the-runner-for-a-job.
      #
      # Default: `["ubuntu-latest"]`
      runs-on: '["ubuntu-latest"]'

      # Environment variables in multilines format "key=value" to pass to the linter.
      # See https://github.com/super-linter/super-linter.
      linter-env: ""

      # Lint toolchain to use for Super-Linter JavaScript and frontend validators.
      # Supported values: biome, eslint-prettier.
      #
      # Default: `biome`
      javascript-linter-toolchain: biome

      # Lint toolchain to use for Super-Linter Python format validators.
      # Supported values: black, ruff-format.
      #
      # Default: `ruff-format`
      python-linter-toolchain: ruff-format

      # JSON array of languages to analyze with CodeQL.
      # See https://codeql.github.com/docs/codeql-overview/supported-languages-and-frameworks/.
      # Leave empty to disable the check.
      #
      # Default: `["actions"]`
      codeql-languages: '["actions"]'

      # List of files or directories where GitHub Actions and workflows are located.
      # Supports glob patterns.
      # Leave empty to disable the check.
      #
      # Default: `./action.yml
      # ./.github/workflows/**/*.yml
      # ./actions/**/*.yml
      # `
      action-files: |
        ./action.yml
        ./.github/workflows/**/*.yml
        ./actions/**/*.yml

      # Run checks on all files, not just the changed ones.
      # Default: `${{ github.event_name != 'pull_request' }}`
      lint-all: false
```

<!-- usage:end -->

<!-- inputs:start -->

## Inputs

### Workflow Call Inputs

| **Input**                         | **Description**                                                                           | **Required** | **Type**    | **Default**                                                                                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------------------- | ------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`runs-on`**                     | JSON array of runner(s) to use.                                                           | **false**    | **string**  | `["ubuntu-latest"]`                                                                                                                                |
|                                   | See <https://docs.github.com/en/actions/using-jobs/choosing-the-runner-for-a-job>.        |              |             |                                                                                                                                                    |
| **`linter-env`**                  | Environment variables in multilines format "key=value" to pass to the linter.             | **false**    | **string**  | -                                                                                                                                                  |
|                                   | See <https://github.com/super-linter/super-linter>.                                       |              |             |                                                                                                                                                    |
| **`javascript-linter-toolchain`** | Lint toolchain to use for Super-Linter JavaScript and frontend validators.                | **false**    | **string**  | `biome`                                                                                                                                            |
|                                   | Supported values: biome, eslint-prettier.                                                 |              |             |                                                                                                                                                    |
| **`python-linter-toolchain`**     | Lint toolchain to use for Super-Linter Python format validators.                          | **false**    | **string**  | `ruff-format`                                                                                                                                      |
|                                   | Supported values: black, ruff-format.                                                     |              |             |                                                                                                                                                    |
| **`codeql-languages`**            | JSON array of languages to analyze with CodeQL.                                           | **false**    | **string**  | `["actions"]`                                                                                                                                      |
|                                   | See <https://codeql.github.com/docs/codeql-overview/supported-languages-and-frameworks/>. |              |             |                                                                                                                                                    |
|                                   | Leave empty to disable the check.                                                         |              |             |                                                                                                                                                    |
| **`action-files`**                | List of files or directories where GitHub Actions and workflows are located.              | **false**    | **string**  | <!-- textlint-disable --><pre lang="text">./action.yml&#13;./.github/workflows/\*\*/\*.yml&#13;./actions/\*\*/\*.yml</pre><!-- textlint-enable --> |
|                                   | Supports glob patterns.                                                                   |              |             |                                                                                                                                                    |
|                                   | Leave empty to disable the check.                                                         |              |             |                                                                                                                                                    |
| **`lint-all`**                    | Run checks on all files, not just the changed ones.                                       | **false**    | **boolean** | `${{ github.event_name != 'pull_request' }}`                                                                                                       |

<!-- inputs:end -->

<!-- secrets:start -->

## Secrets

| **Secret**         | **Description**                                                   | **Required** |
| ------------------ | ----------------------------------------------------------------- | ------------ |
| **`github-token`** | Token for marking the status of linter run in the Checks section. | **false**    |
|                    | See <https://github.com/super-linter/super-linter#how-to-use>.    |              |
|                    | Default GITHUB_TOKEN.                                             |              |

<!-- secrets:end -->

<!-- outputs:start -->
<!-- outputs:end -->

<!-- jscpd:ignore-start -->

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
<!-- jscpd:ignore-end -->
