Status: accepted as of 2026-11-30

# Progress log fragments (protocol 1.16)

JTS approved extending the protocol 1.15 changelog fragment pattern to the progress log, so parallel PRs never conflict on `docs/progress-log.md`.

## Why

Every finished PR prepends a short entry to `docs/progress-log.md`. Two otherwise unrelated PRs therefore conflict on that shared file. GitHub's merge button does not honor a local `merge=union` attribute. `scripts/merge-union-files.sh` remains a workaround and stays useful for in-flight pre-1.16 PRs and other shared logs.

The same problem on `docs/changelog.md` was fixed in protocol 1.15 by writing one fragment file per issue and compiling at release time.

This came up after Family Planner [PR #97](https://github.com/qiqstart/family-week/pull/97) and [PR #99](https://github.com/qiqstart/family-week/pull/99) conflicted on the progress log (and on a hand-maintained test file list). JTS asked how to prevent that class of conflict, then approved proposing this change and trialing it in Family Planner ([qiqstart/family-week#102](https://github.com/qiqstart/family-week/issues/102), [PR #103](https://github.com/qiqstart/family-week/pull/103)).

## Rule

Each PR adds its own file `docs/progress.d/<issue-number>-<short-slug>.md` (a normal progress entry with the `### YYYY-MM-DD HH:MM (Asia/Jerusalem) · <agent>` heading) instead of editing `docs/progress-log.md`. Naming by issue number avoids collisions.

Agents read uncompiled fragments first, then the top 3–5 entries of the compiled log.

Fragments are compiled into `docs/progress-log.md` at release time, not on every merge. Compiling on merge would add an extra commit to main, and repos that auto-deploy on push to main would get an extra production deploy per merge. Historical entries already in the compiled log are left in place.

## Script

`scripts/compile-progress.sh` (bash, no extra deps) prepends the fragments newest heading first. Preview by default; `--apply` writes the log and deletes the compiled fragments (`README.md` and `.gitkeep` stay). Running it with nothing to compile is a no-op.

This script is not in PPU's `PROTO_FILES` (same as the 1.15 compile script and the 1.14 deploy scripts). A later PPU ships the 1.16 docs and version only. Repos can add `docs/progress.d/` in the first feature PR after they adopt 1.16, and copy the compile script from the template when they need a release compile.

## Transition

PRs opened before 1.16 that already edit `docs/progress-log.md` are still OK. That file stays on the union-merge allowed list for those in-flight PRs and for any accidental edits.

## Optional recommendation (not a required protocol file)

App repos that list test files by hand in `package.json` hit the same class of conflict when two PRs each add a test. Prefer a glob (for example `node --test 'src/**/*.test.ts'`, or a small runner that globs `*.test.ts`) so new test files do not need a shared-file edit. Family Planner does this with `scripts/run-tests.mjs` in [PR #103](https://github.com/qiqstart/family-week/pull/103). This template does not add a test runner; it is guidance for app repos.

## Follow-ups (not this change)

- Do not run PPU in this work; do not roll 1.16 out to other repos here.
- Do not change repo-admin in this work.

## Decisions

- 2026-11-30: JTS approved proposing per-PR progress-log fragments, compiled at release time, after Family Planner PRs conflicted on `docs/progress-log.md`. He also approved trialing the pattern in Family Planner without waiting for this version to roll out.
- 2026-11-30: File names start with the issue number so two PRs cannot pick the same path.
- 2026-11-30: Do not roll this out to other repos or change repo-admin in this work.
- 2026-11-30: Globbed test scripts are recommended for app repos, not required as a template script.
