# ADR 0004: Unified CI reporting

- Status: Accepted
- Date: 2026-12-02
- Scope: Common reporting, language and container producers, and consumer CI
- Supersedes: the reporting implementation in [ADR 0001](0001-bundle-ci-report-parser.md)
- Publication defaults superseded by [ADR 0008](0008-expandable-ci-diagnostics.md)

## Context

Report parsing, coverage uploads, comments and CI completion checks were spread
across language actions and workflows. Consumers repeated report paths, forwarded
artifact IDs and configured publication in several places. The unreleased design
also accumulated custom parsers and provider clients.

Breaking changes are accepted. This record consolidates the decisions made for
this feature from 2026-11-26 through 2026-12-02. It replaces the separate draft
records introduced during that design, while retaining the accepted behavior
and relevant evidence below. Earlier shared-package and custom-client approaches
were rejected because they increased the maintenance burden.

## Producer contract and consumer experience

Consumers keep language `continuous-integration.yml` workflows. They configure
commands that emit supported native results; they do not declare report filenames
or forward artifact inventories. Language actions supply execution context and
required report kinds to Common's `prepare-ci-reports` action.

The command writes to a fresh `CI_REPORTS_DIR`. Preparation discovers supported
outputs, validates and converts them using maintained tools, then uploads one
artifact. Missing required kinds, malformed reports and failed commands remain
failures. Available diagnostics are retained. Stale checkout files cannot satisfy
the contract. File selection remains an internal option for custom adapters.

Use CTRF and JUnit tooling for test results, Reviewdog and Microsoft's formatter
for lint, Istanbul for JavaScript coverage maps, and ReportGenerator for coverage
conversion and merging. Do not maintain another native-format parser or provider
SDK. Each action owns its implementation and bundle; actions compose with `uses:`.

The artifact contains a small identity manifest, normalized reports and native
evidence. Commit, workflow run, attempt, project and runtime identify each check.
Source paths stay inside the checkout and preserve project-relative identities.
Files from prebuilt containers must map to the tested repository revision.

## Test results and coverage

Retain detailed test outcomes on every runtime. Run lint and collect coverage
once per project, on the primary runtime. A secondary runtime or an isolated
bundle verification does not need another coverage measurement. All Common
source-test packages collect coverage in their primary CI run.

Prefer combined native test and coverage data when it is complete. Jest/Vitest
JSON can serve both roles and is retained once. Native shard merges remain the
runner's responsibility; missing shards and failed shard executions stay fatal.
Separate results and coverage are valid when a runner requires them. Never add
percentages or treat equivalent exports as independent measurements.

### Historical format evidence

On 2026-11-28, OpenClover 5.1.1 with Maven 3.9, Temurin 21, JUnit 4.13.2 and
Surefire 3.5.4 was exercised with passing, failing, ignored and parameterized
cases. Surefire retained five cases; Clover emitted three method outcomes,
omitting the skipped outcome and collapsing parameterized executions. Therefore
Clover is supported for coverage, with separate test results. Its `testproject`
coverage does not establish executed test outcomes. The run took 11.39 seconds,
excluding image download; that is historical evidence, not current validation.

The Vitest shard experiment also retained separate JSON and LCOV: JSON reporting
finished before merged coverage was available. Ordinary combined JSON remains
supported. Node's built-in runner emits JUnit and LCOV; pytest, Go and PHPUnit
likewise retain their native result and coverage outputs. Container probes such
as Goss do not promise source coverage merely because they return test results.

## One publication workflow

The outer caller invokes `publish-ci-reports.yml` once after all producers.
Publication settings, credentials and write permissions belong to this call.
Language CI workflows only run checks and produce artifacts.

The publication action collects the current artifacts, publishes annotations,
merges coverage and renders the report. The workflow uploads coverage through a
matrix of provider, language, label and artifact-relative file path, then
publishes one final summary and comment. Empty matrices are skipped and upload
failures do not cancel other destinations. Keep scheduling and permissions in
the workflow; use maintained GitHub, Codecov, Coveralls and sticky-comment actions.

Lint and test-result publication default to annotations. Coverage defaults to
GitHub Code Quality when available, with comment fallback for known unavailable
capability. Unexpected API errors and selected-provider failures remain errors.
Codecov and Coveralls own their coverage comments and comparisons; do not combine
them with Common's coverage comment. With an external provider, `auto` falls back
to the Actions summary instead of adding a duplicate coverage comment.

Publish a readable overview with project, check, runtime and result. Keep details
in closed Markdown sections, escape untrusted text, and link to logs and retained
evidence. Group related results without hiding failed executions or inventing
test counts from job status. The final summary includes upload failures.

Partial reruns replace only the same check's older attempt and preserve successful
results from the same run and commit. Reject duplicate artifacts. Check current
PR head and run attempt immediately before uploads and comment updates. Serialize
only the comment update. Forks keep summaries and annotations without write calls.

## Independent completion gate

`check-jobs.yml` uses one GitHub Script step, with no action package or bundle.
Callers pass `toJSON(needs)` and only explicitly permitted skipped job IDs. Invalid
input, failures, cancellations and unexpected skips fail the gate. The terminal
required check depends on producers and publication; successful reporting cannot
make failed tests pass.

Large CI configurations group checks in a reusable workflow exposing
`toJSON(jobs)`. GitHub supplies the internal job inventory, including new jobs.
Validate that output separately and require both that validation and publication
in the terminal gate. Matrix members are handled by GitHub's dependency results,
without maintaining a required-check entry for each runtime combination.

The [discussion reviewed on 2026-12-02](https://github.com/orgs/community/discussions/12377#discussioncomment-20065924)
requests wildcard required status checks and references CircleCI's no-op jobs;
it does not announce a GitHub replacement. The thread also mentions
[Merge Gatekeeper](https://github.com/upsidr/merge-gatekeeper), which aggregates
other checks on a commit. That is a broader boundary than this workflow's
explicit dependencies. Keep the existing gate rather than adding another action
and discovery policy. GitHub's [dependency and `always()` semantics](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-jobs#defining-prerequisite-jobs)
provide the execution ordering needed here.

## Maintenance and release order

Use the Node.js reusable CI workflow for each JavaScript package and once for
repository-wide CodeQL/dependency review. Tests are organized by the class or
workflow exercised, with `describe`, `it` and Arrange/Act/Assert sections.
GitHub Script steps use the helpers it already provides. Keep raw filesystem
operations only where no provided helper covers the operation.

On 2026-12-02, Node's JUnit root layout required the fix submitted as
[JUnit-to-CTRF PR #93](https://github.com/ctrf-io/junit-to-ctrf/pull/93). The PR was
open and the latest release was 0.2.0, so builds and source tests applied that small
upstream fix with `patch-package` instead of introducing a second parser.
On 2026-12-07, upgrading to the published 0.2.1 release removed the patch and its
build dependency. Existing tests retain coverage for root cases and unnamed suites.
Other temporary workarounds retain their own upstream links and narrow scope.

Release Common first, then Node.js, then dependent providers and consumers.
Common's own adoption of the new Node producer API stays in separate PR #686,
so Common's initial release depends only on released Node.js tooling. Preserve
local self references and replace candidate pins with released SHAs before
merging dependent PRs.

Validate public pilots first: a multi-project application, a Node workspace,
a Python container application and a Go runtime matrix. Preserve current-run
artifacts, source SHAs and CI links. Native GitHub coverage still requires the
separate Enterprise Cloud pilot: public fallback and simulated capability do
not establish successful native processing. Service enrollment remains an owner
decision. Release-specific acceptance and rollout instructions are maintained in
[PR #683](https://github.com/hoverkraft-tech/ci-github-common/pull/683).

Consumer configuration is generated beside the
[publication workflow](../../.github/workflows/publish-ci-reports.md). Provider
formats and examples are generated beside the
[preparation action](../../actions/quality/prepare-ci-reports/README.md).

## Group validation refinement, 2026-12-03

The final gate now follows `job-results` outputs recursively. This supersedes the
separate group-validation call described above. Consumers group producer jobs in
one reusable workflow and keep `needs: [checks, reports]` on the terminal gate.
GitHub supplies new producer jobs through `toJSON(jobs)` without another inventory.
Allowed skips identify complete paths, such as `checks.docs`. The group and
publication outcomes remain mandatory; missing or invalid exported results fail.

This uses GitHub's workflow dependency ordering and output contexts. It adds no
API polling or cross-workflow check discovery. The reporting workflow continues
to present results without making the completion decision.
