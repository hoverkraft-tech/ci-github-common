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

The [title action](../../actions/quality/lint-pull-request-title/README.md) bundles
[`@hoverkraft/commitlint-config`](https://github.com/hoverkraft-tech/commitlint-config)
and uses it when no rules are configured. A repository can also extend it explicitly:

```json
{
  "extends": ["@hoverkraft/commitlint-config"]
}
```

The shared preset keeps conventional types, required subjects and whitespace rules
blocking. Subject casing and line lengths produce warnings for all authors.
Repository overrides take precedence, including stricter severity settings.
Invalid configuration and missing presets fail validation.

The Super-Linter image supplies `@commitlint/config-conventional` as
its fallback. See this repository's [configuration](https://github.com/hoverkraft-tech/ci-github-common/blob/main/.commitlintrc.json) for
matching warning severities. Additional presets must be available to the image.

## Local and CI validation

Call both shared workflows and keep their versions aligned. Grant `contents: read`
to the semantic workflow job so it can check out the repository configuration.
The checkout does not persist credentials. `pull_request` runs use the PR merge
revision; `pull_request_target` runs use the trusted base revision, so configuration
changes in that PR take effect after merging. No secrets are required.

The standalone [lint-pull-request-title action](../../actions/quality/lint-pull-request-title/README.md)
requires a checkout when called directly. It owns its locked dependencies and
installs them with lifecycle scripts disabled. The bundled shared and conventional
presets are available without a root npm manifest or repository dependency installation.
The action release pins their versions. Locally installed presets take precedence;
install dependencies first when the repository's lockfile must select the version.
Install additional presets or plugins before calling the action. Relative presets resolve from the
repository configuration. Repository rules, parser settings, plugins and ignore
settings are respected. Git-generated messages are not exempt as PR titles unless
the repository explicitly configures that behavior. Warnings appear as GitHub
annotations and do not fail the title check.

Use the same Super-Linter image version in local linting and CI. Run the repository's
`make lint` command before pushing. Set `LOG_LEVEL=INFO` when inspecting commitlint
warnings in Super-Linter, and leave `ENABLE_COMMITLINT_STRICT_MODE` disabled if warnings
should remain nonblocking. Node.js projects with a local `commit-msg` hook need
`@commitlint/cli` and their configured presets installed; let the hook discover the
same root configuration. Follow the [preset usage guide](https://github.com/hoverkraft-tech/commitlint-config/blob/main/docs/usage/commits.md)
for local installation.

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

Nx workspaces keep `@commitlint/config-nx-scopes` after the shared preset in
`extends`. Install workspace dependencies before calling the title action so Nx
can discover project scopes. For these repositories, omit Dependabot's
`include: scope`: its `deps` and `deps-dev` scopes are not Nx project names.
An unscoped `build:` update remains valid without weakening scope validation.

For Renovate, enable semantic commits and use `build` as `semanticCommitType`.
