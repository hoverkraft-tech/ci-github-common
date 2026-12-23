# Maintaining actions

Use Node.js 24 or later. Public actions live under `actions/`; reusable workflows
and action integration tests live under `.github/workflows/`.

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
providers. Tests, lint and coverage have separate sections. Failed checks and
incomplete evidence stay visible. The default lint and test reporters include
annotations and expandable diagnostics in the PR. Selecting Codecov or Coveralls
suppresses coverage measurements in the comment even with `comment` selected.
The Actions summary retains coverage details.

Preparation reads validator exit codes and failure output beside Super-Linter's
native summary. For a single coverage producer, publication keeps its validated
summary and mapped Cobertura file. ReportGenerator supplies the uncovered line
map (`cjson`). For multiple producers it also merges the measurements. LCOV
producers preserve branch identities by mapping only source paths. Identical
LCOV files count once per language. If any producer for a language lacks
mapped LCOV, that language uses mapped Cobertura throughout to keep overlapping
files together. This cannot recover branches omitted by the XML export.
GitHub, Codecov and Coveralls can share the same upload file for one language.
Publication reads individual test failures from CTRF artifacts and renders
diagnostic excerpts as escaped text. Keep large payloads out of step environments.
The renderer budgets 60,000 UTF-8 bytes for comments and 480,000 for summaries,
leaving room for final publication warnings and comment identity. It drops
optional tables before reducing failure excerpts. The retained artifacts contain
the native evidence. Above 90,000 bytes of JSON-encoded Markdown, the workflow's
`markdown` output sends a link and publication warnings. This leaves room for
other results when the completion gate reads `toJSON(needs)` in its environment.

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

Every package in the native matrix calls the generic Node.js
`continuous-integration.yml`. Bundled packages request the ordinary build artifact
with `build: '{"artifact":"dist"}'`. Package scripts define build, lint and tests;
repository security checks run once. Dedicated action integration workflows
exercise the committed bundles through their public action interfaces.

After the package matrix, Common's existing `action-distributions.yml` compares
those build artifacts with committed output, including added and deleted chunks.
It neither rebuilds nor uploads another artifact. Its trusted `workflow_run`
caller can commit the same output for authorized dependency PRs. Test and build
jobs receive no writer credentials. See the
[distribution workflow](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.github/workflows/action-distributions.md)
for setup, path restrictions and recovery.

The Node test preset supplies native reporters and collects source coverage once.
Keep test selection and coverage scope in the normal package scripts.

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
all packages. The Node.js action discovers the packages' JUnit and LCOV outputs
automatically. Callers do not configure report paths, publication destinations
or comments. Test results are required for every package; enabled coverage is
also required. One outer `publish-ci-reports.yml` call publishes all checks.

CI runs on every pull request, including changes targeting another PR branch.

## Validation

`make ci` installs locked dependencies, runs source tests, checks committed
distributions and lints. It fails on check errors and never applies audit or lint
fixes. `make deps-audit` inspects dependencies without changing lockfiles.
Action packages and fixtures keep their independent dependencies.

```sh
npm ci --ignore-scripts --prefix actions/quality/prepare-ci-reports
npm test --prefix actions/quality/prepare-ci-reports
npm run build --prefix actions/quality/prepare-ci-reports
npm ci --ignore-scripts --prefix actions/quality/publish-ci-reports
npm test --prefix actions/quality/publish-ci-reports
npm run build --prefix actions/quality/publish-ci-reports
make lint
```

Use `npm run test:watch` inside a package while editing. Keep coverage patterns
in its `test` script relative to the action directory. Include implementation
files and exclude tests. The Node.js test preset supplies reporters and output
paths in CI.

Use focused integration tests for actual converter binaries and hosted tests for
artifact transport and publication. Organize tests by the class or workflow they exercise, use `describe` and `it`,
and mark Arrange, Act and Assert sections. Keep shared synthetic fixtures in the
action package's `tests/fixtures/` directory.
Test observable contracts, including failed
commands, invalid evidence, fork permissions and partial reruns. Do not copy the
upstream tools' parser test suites into this repository.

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
[Renovate](../../.github/renovate.json) updates tags and digests in `uses: docker://...`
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
