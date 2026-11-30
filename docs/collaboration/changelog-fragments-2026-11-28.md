Status: accepted as of 2026-11-28

# Changelog fragments (protocol 1.15)

JTS approved changing the protocol so parallel PRs never conflict on the shared script/workflow changelog.

## Why

Two PRs that otherwise touch different code both prepend a line to `docs/changelog.md`, and GitHub's merge button reports a conflict. A local `merge=union` in `.gitattributes` does not help, because GitHub's server-side merge ignores it. `scripts/merge-union-files.sh` is a workaround for that class of log conflict; it is still useful for `docs/progress-log.md` and other shared logs.

## Rule

Each PR adds its own file `docs/changelog.d/<issue-number>-<short-slug>.md` (one or a few bullets) instead of editing `docs/changelog.md`. Naming by issue number avoids collisions.

Fragments are compiled into `docs/changelog.md` at release time, not on every merge. Compiling on merge would add an extra commit to main, and repos that auto-deploy on push to main (for example Repo Admin) would get an extra production deploy per merge.

## Script and optional Action

`scripts/compile-changelog.sh` (bash, no extra deps) prepends the fragments under a dated heading (`## YYYY-MM-DD`, or `## <version> — <date>` with `--version`). Preview by default; `--apply` writes the changelog and deletes the compiled fragments (`README.md` and `.gitkeep` stay). Running it with nothing to compile is a no-op.

Optional: copy `scripts/templates/compile-changelog.yml` into a repo's `.github/workflows/` for a manual Actions-tab button. `workflow_dispatch` only, `ubuntu-latest` (no macOS), never on push. It opens a PR and does not push to main.

This script and template are not in PPU's `PROTO_FILES` (same as the 1.14 deploy scripts). A later PPU ships the 1.15 docs and version only. Repos can add `docs/changelog.d/` in the first feature PR after they adopt 1.15, and copy the compile script from the template when they need a release compile.

## Transition

PRs opened before 1.15 that already edit `docs/changelog.md` are still OK. `docs/changelog.md` stays on the union-merge allowed list for those in-flight PRs and for any accidental edits.

## Follow-ups (not this change)

- Repo Admin's changelog view and its merge-union workaround should also read `docs/changelog.d/`, so uncompiled fragments show up before the next release compile. Do not change repo-admin in the protocol-update PR.
- Do not run PPU in this work; do not roll 1.15 out to other repos here.

## Decisions

- 2026-11-28: JTS approved per-PR fragment files compiled at release time, not on every merge, after asking how to avoid changelog conflicts in the protocol itself and whether compiling at release time had downsides.
- 2026-11-28: File names start with the issue number so two PRs cannot pick the same path.
- 2026-11-28: Do not roll this out to other repos or change repo-admin in this work.
