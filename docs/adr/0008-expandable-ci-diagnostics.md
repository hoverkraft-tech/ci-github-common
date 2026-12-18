# ADR 0008: Expandable CI diagnostics

- Status: Accepted
- Date: 2026-12-18
- Supersedes the lint and test publication defaults in [ADR 0004](0004-native-github-coverage.md)

## Context

The [Super-Linter failure in run 49540730696](https://github.com/hoverkraft-tech/ci-github-common/actions/runs/49540730696/job/152528894401)
identified a terminology error and its correction. The default PR overview
omitted both. Embedding the entire tool summary would put the error behind
another list of validators and could exceed the comment size limit.

## Decision

Include lint and test diagnostics in the existing PR comment by default,
alongside annotations. Give each failure a collapsed section with escaped
output and a source link when available. Selecting Codecov or Coveralls
reserves PR coverage details for that provider, even with `comment` selected.
The Actions summary retains all categories.

## Consequences

Callers can omit `comment` for lint or tests to keep those diagnostics in
Actions. Size limits can shorten excerpts and lists. The report links to
the run and retained artifacts. For large summaries the workflow returns a
link in its `markdown` output to keep downstream job inputs small.
