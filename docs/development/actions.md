# Maintaining actions

Use Node.js 24 or later. Public actions live under `actions/`; reusable workflows
and a dedicated test workflow for each action live under `.github/workflows/`.

## Reporting ownership

There are two production reporting responsibilities:

- `prepare-ci-reports` delegates native conversion and validation to maintained
  tools and uploads the resulting report artifact.
- `publish-ci-reports` gathers those artifacts, publishes lint/test annotations,
  and prepares report files. Its collection module selects the current check
  attempt; its Handlebars template defines the summary and comment presentation.

The reusable publication workflow owns coverage uploads and final delivery.
It prepares reports once, uploads selected providers and languages through a
matrix, then publishes one summary and comment after the uploads finish.
Every writable PR receives the compact overview, independently of coverage upload
providers. Tests, lint and coverage have separate sections; failed checks and
incomplete evidence stay visible. The summary includes full diagnostics, while
the `comment` reporters opt into category diagnostics in the PR comment.
The action supplies artifact-relative file paths; upload jobs do not reconstruct
language-specific paths. An empty matrix is skipped. Upload failures remain
failures and appear in the final report; other matrix entries still run.

Language CI workflows call their lint and test actions to produce report artifacts.
Keep publication jobs, reporter inputs and provider credentials out of these
workflows. The outer caller invokes `publish-ci-reports.yml` once for all checks.

Each action owns its source, package, lockfile and bundled distribution. Actions
compose with `uses:`; they never import another action's files. No runtime npm
installation is needed. Reviewdog and the .NET coverage runtime are provisioned
by maintained setup actions, with versions pinned in metadata.

Keep one class per source file, named after its responsibility. Preparation
separates test, lint and coverage adapters; publication separates artifact
collection, publication policy and presentation. Reviewdog owns lint annotations,
and the workflow composes upstream upload actions. Local code handles report provenance,
repository paths, rerun selection and the Hoverkraft presentation.

Do not add native format parser classes or external-service clients. Prefer a
runner's existing reporter, then a maintained converter. Add a format only for a
concrete consumer and validate it with an actual sample. Provider upload behavior
belongs to the upstream action. Keep workflow status policy in
[`check-jobs.yml`](../../.github/workflows/check-jobs.yml), a single GitHub Script
step with no package or bundle.

The `discard-report-fixtures` helper is restricted to negative integration fixtures;
it refuses deletion of successful evidence and uses GitHub's artifact SDK.

## Action test workflows

Each JavaScript action's dedicated test workflow calls the
[Node.js `continuous-integration.yml`](https://github.com/hoverkraft-tech/ci-github-nodejs/blob/main/.github/workflows/continuous-integration.yml)
workflow directly. It owns setup, dependency installation and package tests.
Its test action validates native JUnit and LCOV reports and uploads the report
artifact in the test job, including after a test failure. Each command receives
a fresh `CI_REPORTS_DIR`; `CI_TEST_COVERAGE` selects coverage collection.
Keep action integration tests as separate jobs in the dedicated workflow.
CodeQL and dependency review run once for the repository through the same
Node.js workflow, with build, lint and tests disabled for that call.
See [download-artifact's tests](../../.github/workflows/__test-action-download-artifact.yml).

The Node test preset collects source coverage once and supplies native reporters.
Callers preserve package-specific test selection and coverage scope through native
arguments. Isolated distribution checks do not collect coverage.
The preparation package retains a custom `test:ci` command because it must apply
its temporary upstream parser patch before executing tests. Remove that command
alongside the patch when the fixed converter is adopted.

The publication workflow has no separate JavaScript package. Its implementation
is tested through the publication action's Node.js CI; its workflow test verifies
the artifact and summary from the actual outer publication job.

Repository checks run in [a reusable workflow](../../.github/workflows/__checks.yml)
whose `job-results` output is `${{ toJSON(jobs) }}`. GitHub supplies every job's
result, including failures and skips. The outer workflow waits for that call,
publishes reports and checks both the individual results and publication. Adding
a check does not require updating a second list of required jobs.
The dedicated completion-workflow test calls the workflow and exercises its
actual inline script for rejected results. It uses the hosted runner's `yq`
and the Node.js assertion library, with no npm installation.

Test callers select the action directory. Coverage is enabled by default for
all packages. Callers select native execution arguments where needed.
The Node.js action discovers the packages' JUnit and LCOV outputs automatically.
Callers do not configure report paths, publication destinations or comments.
Test results are required for every package; enabled coverage is also required.
One outer `publish-ci-reports.yml` call publishes the results from all checks.

CI runs on every pull request, including changes targeting another PR branch.

## Validation

`make ci` fails on check errors and never applies audit or lint fixes. Commit
regenerated distributions before its freshness check. `make deps-audit` inspects
advisories without modifying dependencies. Fixture and action dependencies remain
independent. Common's shared distribution workflow rebuilds once on the host,
then tests the committed bundle on both host and container. The isolated tester
uses `test` unless a distinct `test:distribution` suite is declared.

For focused checks:

```sh
npm ci --ignore-scripts --prefix actions/quality/prepare-ci-reports
npm test --prefix actions/quality/prepare-ci-reports
npm run build --prefix actions/quality/prepare-ci-reports
npm ci --ignore-scripts --prefix actions/quality/publish-ci-reports
npm test --prefix actions/quality/publish-ci-reports
npm run build --prefix actions/quality/publish-ci-reports
make lint
```

Use focused integration tests for actual converter binaries and hosted tests for
artifact transport and publication. Organize tests by the class or workflow they exercise, use `describe` and `it`,
and mark Arrange, Act and Assert sections. Keep shared synthetic fixtures in the
action package's `tests/fixtures/` directory.
Test observable contracts, including failed
commands, invalid evidence, fork permissions and partial reruns. Do not copy the
upstream tools' parser test suites into this repository.

Preparation applies a temporary `patch-package` fix during source tests and builds
for [JUnit root layouts](https://github.com/ctrf-io/junit-to-ctrf/pull/93). Remove
the patch and its build dependency after upgrading to the fixed release.

Regenerate action/workflow readmes through CI Dokumentor after metadata changes.
See the [consumer contract](../../.github/workflows/publish-ci-reports.md).

### Action structure pattern

Actions follow the structure below. Related quality actions are grouped under
`actions/quality/` using the same structure.

```text
actions/{action-name}/
├── action.yml        # Action definition with inputs/outputs
├── README.md         # Usage documentation (auto-generated by CI Dokumentor)
└── *.js/other files  # Optional helper scripts or assets
```

### Development standards

1. **Pinned dependencies** - reference external actions by their full commit SHA with the version in a comment.
2. **Composite-first** - encapsulate logic in composite actions and keep scripts minimal.
3. **Early validation** - validate inputs up front using GitHub Script or shell guards and fail fast with helpful messages.
4. **Consistent branding** - set `author: hoverkraft` and `branding.color: blue` with an appropriate icon in every `action.yml`.

## Development Workflow

```bash
make setup       # Install locked action dependencies
make test        # Run source tests
make build       # Regenerate action distributions
make ci          # Install, test, verify committed distributions and lint
make lint-fix    # Explicitly apply lint fixes
gh act -W .github/workflows/<workflow>.yml  # Exercise workflows locally when needed
```

### Dependency updates

[Dependabot](../../.github/dependabot.yml) is the primary dependency updater for Dockerfile
images, GitHub Actions, npm, and devcontainer dependencies.
[Renovate](../../.github/renovate.json) only updates tags and digests in `uses: docker://...`
action references, including Ratchet and Super-Linter, which
[Dependabot does not support](https://github.com/dependabot/dependabot-core/issues/8362).
Super-Linter's Dockerfile and workflow references receive separate update pull
requests from their respective bots; review them together to keep the images aligned.

The [Renovate workflow](../../.github/workflows/__renovate.yml) runs on Fridays at 04:23 UTC
and supports manual dispatch. A seven-day release delay applies when registry
timestamps are available. GHCR updates remain eligible because Renovate's
[Docker datasource](https://docs.renovatebot.com/modules/datasource/docker/)
only provides release timestamps for Docker Hub.

The workflow uses the `CI_BOT_APP_CLIENT_ID` variable and `CI_BOT_APP_PRIVATE_KEY`
secret. The GitHub App
must be installed on this repository with Checks read access and Contents, Issues,
Pull requests, Commit statuses, and Workflows write access. Renovate opens pull
requests for review; automatic merging is disabled.

## File Structure

```text
actions/                      # Composite GitHub Actions
.github/workflows/            # Reusable workflows (.yml) with accompanying docs (.md)
Dockerfile                    # Super Linter container definition
Makefile                      # Lint helpers
```
