# Common commit process

Keep commitlint configuration at the repository root. Local commit hooks, the
shared [linter workflow](../../.github/workflows/linter.md), and the
[semantic pull request workflow](../../.github/workflows/semantic-pull-request.md)
read that configuration. Repository rules apply equally to contributors and bots.

Use Conventional Commits for commits and pull request titles:

```text
fix(release): preserve the prepared tag
build(deps): bump a dependency
feat(api)!: require a release tag
```

## Repository configuration

Use commitlint's standard configuration formats, such as `.commitlintrc.json`,
`commitlint.config.cjs`, or the `commitlint` field in the root `package.json`.
Keep one configuration source. Extend a preset and override only the rules that
need different behavior. See the [commitlint configuration reference](https://commitlint.js.org/reference/configuration.html).

Use the versioned
[`@hoverkraft/commitlint-config` preset](https://github.com/hoverkraft-tech/commitlint-config)
to share the policy across repositories. Once a version has been published, install
it at the repository root and commit the manifest and lockfile:

```bash
npm install --save-dev --save-exact @commitlint/cli @hoverkraft/commitlint-config
```

Configure the repository to extend it:

```json
{
  "extends": ["@hoverkraft/commitlint-config"]
}
```

The preset extends the conventional configuration, keeping type, subject and
whitespace errors blocking while reporting subject casing and line lengths as
warnings. These warnings apply equally to people and bots. A repository can choose
stricter rules, which can still reject generated Dependabot messages. The image
and title workflow do not silently override repository severities.

The dedicated repository owns policy tests, package versioning and npm publication.
See its [usage guide](https://github.com/hoverkraft-tech/commitlint-config/blob/main/docs/usage/commits.md)
for the policy and its [release guide](https://github.com/hoverkraft-tech/commitlint-config/blob/main/docs/development/releasing.md)
for publication prerequisites.

The Super-Linter image supplies the conventional preset as a fallback when no
configuration is found. The title action follows commitlint's `--default-config`
behavior: it uses the conventional preset when configuration resolves to no rules.
Invalid configuration and missing presets fail validation.

## Local and CI validation

Both reusable workflows detect `@hoverkraft/commitlint-config` in the root
`package.json` dependencies or devDependencies. They install the repository's
locked root dependencies with lifecycle scripts disabled before validating
commits or titles. This installs the full root dependency set; installation
failures stop the check. The installed preset version takes precedence over
globally available configuration.

Before local linting, run `npm ci --ignore-scripts` at the repository root. The
shared Super-Linter image supplies the conventional preset only. Repositories
using another application language still need a root tooling manifest and lockfile,
or a custom lint image that includes the pinned preset.
This repository's `make setup` and `make lint` install the root tooling dependencies
with lifecycle scripts disabled.

Call both shared workflows and keep their versions aligned. Grant `contents: read`
to the semantic workflow job so it can check out the repository configuration.
The checkout does not persist credentials. `pull_request` runs use the PR merge
revision; `pull_request_target` runs use the trusted base revision, so configuration
changes in that PR take effect after merging. No secrets are required.

The standalone [lint-pull-request-title action](../../actions/quality/lint-pull-request-title/README.md)
requires a checkout when called directly. It owns its locked dependencies and
installs them with lifecycle scripts disabled. The bundled conventional preset is
available without installing the repository's dependencies. Install any additional
presets or plugins before calling the action. Relative presets resolve from the
repository configuration. Repository rules, parser settings, plugins and ignore
settings are respected. Git-generated messages are not exempt as PR titles unless
the repository explicitly configures that behavior. Warnings appear as GitHub
annotations and do not fail the title check.

Use the same Super-Linter image version in local linting and CI. Run the repository's
`make lint` command before pushing. Set `LOG_LEVEL=INFO` when inspecting commitlint
warnings in Super-Linter, and leave `ENABLE_COMMITLINT_STRICT_MODE` disabled if warnings
should remain nonblocking. Node.js projects with a local `commit-msg` hook need
`@commitlint/cli` and their configured presets installed; let the hook discover the
same root configuration.

Merge settings must preserve a validated conventional message. If squash merging
is enabled, use the validated PR title for the resulting commit. A passing title
check does not validate edits made to the merge message afterward.

## Dependency updates

Configure every Dependabot ecosystem with explicit message options:

```yaml
commit-message:
  prefix: build
  include: scope
```

Dependabot does not read commitlint configuration. Its prefix setting does not
control every formatting detail: subjects may be capitalized and generated titles
or commit-body lines may exceed the preset's length limits. Configure the desired
severity in the repository's commitlint rules. Updating the Dependabot configuration
does not rewrite existing commits.

`prefix: build` also applies to development dependencies unless `prefix-development`
overrides it. `include: scope` adds `deps` or `deps-dev`. Keep group names concise
because they appear in titles. Dependabot requires its configuration in each
repository's `.github` directory and has no documented remote `extends` mechanism;
the shared npm preset configures commitlint, not Dependabot.

For Renovate, enable semantic commits and use `build` as `semanticCommitType`.
