# Full protocol changelog (moved from COLLABORATION.md)

Newest first. Only the last 1–2 versions stay in COLLABORATION.md.

- 1.21: A PR's base must be the default branch (main). Never stack PRs or target another PR's branch. If work depends on another PR, wait for it to merge, or use a merge-chain issue with every PR based on main.
- 1.20: The 1.19 agent-merge exception is withdrawn. Protocol-update PRs are merged only by JTS (via scripts/merge-protocol-updates.sh or the Repo Admin Scripts button). Agents must not merge them or spend effort on them. Usage-postpone for heavy work is unchanged.
- 1.19: Agents may merge protocol-update PRs in the repo without asking (same ID and guards as MPU; oldest first; never any other PR). Don't report routine protocol merges. Before merging or starting heavy work, postpone if usage is about to run out (~10% left).
- 1.18: A warn-only GitHub Action (.github/workflows/protocol-version-check.yml, ubuntu-latest) compares the PR body's Collaboration version: line to the public qiqstart/protocol-version repo (raw COLLABORATION_VERSION, no token). Missing or older → a warning and job summary, not a failure (set STRICT=true later to fail). If the published version can't be read, it notices and passes. After a protocol bump, update protocol-version by PR with a scrubbed PROTOCOL_CHANGES.md.
- 1.17: Every protocol bump must add an entry to PROTOCOL_CHANGES.md. Bots: when a repo's COLLABORATION_VERSION is newer than the last version you used, read only the entries between them.
- 1.16: PRs add docs/progress.d/<issue>-<slug>.md instead of editing docs/progress-log.md. Compile at release time with scripts/compile-progress.sh (not on every merge). Pre-1.16 PRs that edit progress-log.md are still OK. Read uncompiled fragments first, then the top of the compiled log.
- 1.15: PRs add docs/changelog.d/<issue>-<slug>.md instead of editing docs/changelog.md. Compile at release time with scripts/compile-changelog.sh (not on every merge). Pre-1.15 PRs that edit changelog.md are still OK.
- 1.14: standard deploy scripts (devices + web). Prod deploys need JTS's explicit yes. Device workflows: jts-mac self-hosted, workflow_dispatch only, never on push.
- 1.13: each repo keeps docs/progress-log.md (newest first). scripts/push-protocol-update.sh creates a starter log if missing, never overwrites. ready-to-merge label: agents add it when a PR is finished and remove it on new changes or blockers; a signal, not permission to merge. PPU creates the label if missing.
- 1.12: existing repos join the protocol only via scripts/push-protocol-update.sh --repo (dry run, then --apply), never by hand; script also detects unlabeled protocol PRs. New web apps via scripts/new-web-project.sh start on the protocol.
- 1.11: protocol-update PRs are pushed to all repos by scripts/push-protocol-update.sh (run from project-template), not by bots.
- 1.10: AGENTS.md carries a short core-rules summary so it works as a one-line entry point; new rules: prefer scripts/ over manual steps; repos not on the protocol copy files from project-template main via a protocol-update PR.
- 1.9: don't message JTS about routine protocol-update PRs (opening, merging, version bumps); only failures, conflicts or needed action.
- 1.8: protocol-update label; JTS merges via scripts/merge-protocol-updates.sh; Depends-on line; blocked-by label; full chain when reporting a waiting PR; scripts/pr-dependencies.sh; cleanup workflow; backfill script; blurb per new script/workflow; docs/changelog.md for script/workflow changes.
- 1.7: platform standards table; iOS standards (version in Settings, bump every deploy, public changelog, vague security fixes, deep link); web stub.
- 1.6: shorter core; details moved to docs/collaboration/; glossary; changelog; AGENTS.md is a pointer. No rule changes.
- 1.5: merge order in arrows, deploy-safe server code, unblock on completion, "Merges with" and install lines, known CI noise, real issue links, throwaway DB branches.
- 1.4: PRs needing a migr or manual step carry a DNM warning.
- 1.3: check the one-line COLLABORATION_VERSION file first, at most once a day.
- 1.2: when to check for new versions; PRs record the protocol version.
- 1.1: web apps: home screen icon and title.
