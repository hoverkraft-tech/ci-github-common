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
Keep one configuration source. Use the versioned
[`@hoverkraft/commitlint-config` preset](../../packages/commitlint-config/README.md)
instead of copying its rules into each repository. It uses commitlint's standard
[shareable configuration](https://commitlint.js.org/concepts/shareable-config.html).
Install a published version at the repository root and commit the lockfile:

```bash
npm install --save-dev --save-exact @commitlint/cli @hoverkraft/commitlint-config
```

Then configure `.commitlintrc.json`:

```json
{
  "extends": ["@hoverkraft/commitlint-config"]
}
```

The preset extends `@commitlint/config-conventional`. Conventional types, required
subjects, lowercase types, header whitespace and trailing subject periods remain
blocking. Subject casing and lines longer than 100 characters produce warnings.
The [Conventional Commits specification](https://www.conventionalcommits.org/en/v1.0.0/)
does not impose a subject case or a character limit. These style warnings apply
equally to people and bots; dependency updates are still validated.

Repository overrides remain supported, including stricter rules. A blocking length
limit can reject generated Dependabot titles even with an explicit prefix. The
image and title workflow never silently relax repository rules.

The preset must be published before consumers install it from npm. See
[maintaining the shared preset](../development/actions.md#shared-commitlint-preset)
for packaging and rollout requirements.

The Super-Linter image supplies the conventional preset as a fallback when no
configuration is found. The title action follows commitlint's `--default-config`
behavior: it uses the conventional preset when configuration resolves to no rules.
Invalid configuration and missing presets fail validation.

## Local and CI validation

Call both shared workflows and keep their versions aligned. Grant `contents: read`
to the semantic workflow job so it can check out the repository configuration.
The checkout does not persist credentials. `pull_request` runs use the PR merge
revision; `pull_request_target` runs use the trusted base revision, so configuration
changes in that PR take effect after merging. No secrets are required.

The standalone [lint-pull-request-title action](../../actions/quality/lint-pull-request-title/README.md)
requires a checkout when called directly. It owns its locked dependencies and
installs them with lifecycle scripts disabled. The bundled conventional and
Hoverkraft presets are available without installing the repository's dependencies.
To use the exact preset version in the repository lockfile, install the repository's
dependencies before calling the action. Install any additional presets or plugins
too. Relative presets resolve from the repository configuration. Repository rules,
parser settings, plugins and ignore
settings are respected. Git-generated messages are not exempt as PR titles unless
the repository explicitly configures that behavior. Warnings appear as GitHub
annotations and do not fail the title check.

Both reusable workflows detect `@hoverkraft/commitlint-config` in the root
`package.json` dependencies or devDependencies and install the repository's locked
dependencies with lifecycle scripts disabled. This makes the locally installed
version take precedence over the title action's bundled version. The installation
includes the full root dependency set; installation failures stop the check.

The current Super-Linter image bundles the conventional preset only. Before local
linting, run `npm ci --ignore-scripts` at the repository root. Repositories using
another application language still need a root tooling manifest and lockfile, or
a custom lint image with the same pinned preset. Missing presets fail validation;
they do not silently fall back.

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

Configure every Dependabot ecosystem with explicit message options, including
ecosystems that only update development dependencies:

```yaml
commit-message:
  prefix: build
  include: scope
```

`prefix: build` also applies to development dependencies unless `prefix-development`
overrides it. `include: scope` adds `deps` or `deps-dev`. Keep group names concise
because Dependabot includes them in generated titles. These options are documented
in the [Dependabot reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#commit-message).

Dependabot requires a `.github/dependabot.yml` or `.github/dependabot.yaml` in each
repository's default branch. It has no documented remote `extends` option. Keep
ecosystems, directories, schedules and groups in that repository. Shared tooling
can check or update the message settings through reviewed changes; placing a
Dependabot file in an organization `.github` repository does not make it inherited.

Dependabot does not read commitlint configuration. Its prefix setting does not
control every formatting detail: subjects may be capitalized and generated titles
or commit-body lines may exceed the preset's length limits. The shared preset
reports those style differences as warnings while keeping structural errors
blocking. Updating the Dependabot configuration does not rewrite existing commits.
Renaming a PR changes its title only, not its commit messages.

A dependency update can still fail application installation, linting or tests.
Resolve incompatible dependency versions in the application; changing commitlint
rules cannot fix those failures.

For Renovate, enable semantic commits and use `build` as `semanticCommitType`.
