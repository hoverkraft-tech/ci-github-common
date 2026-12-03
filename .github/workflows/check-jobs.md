<!-- header:start -->

# GitHub Reusable Workflow: Check jobs

<div align="center">
  <img src="../logo.svg" width="60px" align="center" alt="Check jobs" />
</div>

---

<!-- header:end -->
<!-- overview:start -->

## Overview

Group checks in a reusable workflow exposing job-results: ${{ toJSON(jobs) }}.
Call this workflow with if: always(), needs: [checks, reports] and
job-results: ${{ toJSON(needs) }}. Exported group results are checked recursively,
so adding a check inside the group does not change the final dependency list.
Only job paths explicitly listed in allow-skipped may be skipped; failures and
cancellations always fail. See [publication examples](publish-ci-reports.md#consumer-workflow).

<!-- overview:end -->
<!-- usage:start -->

## Usage

```yaml
name: Check jobs
on:
  push:
    branches:
      - main
permissions: {}
jobs:
  check-jobs:
    uses: hoverkraft-tech/ci-github-common/.github/workflows/check-jobs.yml@d2ffd56d454d76f14fef75ec9a3feeb0fb94843e # feat/native-github-coverage
    with:
      # JSON needs or jobs context. Reusable groups expose their complete jobs context as a job-results output, which is validated along with the group and publication outcomes.
      # This input is required.
      job-results: ""

      # Newline-separated job paths that may intentionally be skipped, such as docs or checks.docs inside a reusable group. Failures and cancellations remain fatal.
      allow-skipped: ""
```

<!-- usage:end -->
<!-- inputs:start -->

## Inputs

### Workflow Call Inputs

| **Input**           | **Description**                                                                                                                                                           | **Required** | **Type**   | **Default** |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- | ----------- |
| **`job-results`**   | JSON needs or jobs context. Reusable groups expose their complete jobs context as a job-results output, which is validated along with the group and publication outcomes. | **true**     | **string** | -           |
| **`allow-skipped`** | Newline-separated job paths that may intentionally be skipped, such as docs or checks.docs inside a reusable group. Failures and cancellations remain fatal.              | **false**    | **string** | -           |

<!-- inputs:end -->
<!-- outputs:start -->
<!-- outputs:end -->
<!-- examples:start -->
<!-- examples:end -->
