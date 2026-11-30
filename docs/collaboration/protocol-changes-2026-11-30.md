Status: accepted as of 2026-11-30

# Protocol change list (protocol 1.17)

JTS approved a pull-based way for bots to catch up on collaboration-protocol updates without being woken for every bump.

## Why

A protocol update in this template only changes the template. Each repo adopts it later, and a bot may stay idle through several bumps. Waking every bot on every update would interrupt idle agents, and a bot that is not working in a repo does not need the new rules yet.

The reliable alternative is to have bots check when they start work: compare the repo's `COLLABORATION_VERSION` with the last version that bot used, and if it is newer, read only the entries in between.

## Rule

`PROTOCOL_CHANGES.md` (repo root) lists each protocol version, newest first. Each heading has 1–4 plain-language lines on what a bot must now do differently. Entries are derived from git history and `COLLABORATION.md` diffs, not invented.

Top of the file: bots, when a repo's `COLLABORATION_VERSION` is newer than the last version they used, read only the entries between them.

Every protocol bump must add an entry to this file.

`scripts/push-protocol-update.sh` copies `PROTOCOL_CHANGES.md` with the other protocol-owned files (`PROTO_FILES`, and `PROTO_RE` so unlabeled protocol PRs that touch it still count).

This file lives at the repo root, not under `docs/collaboration/`, so later PPU runs ship it (a path under `docs/collaboration/` would already have been included, but the start-of-work check needs a stable, obvious path).

## Transition

Historical entries back to 1.1 are included because `COLLABORATION.md` and git history reconstruct them accurately. A bot that last used 1.14 and now sees 1.17 reads only 1.15, 1.16, and 1.17.

The daily template version check in `COLLABORATION.md` is unchanged: that check is whether *this template* has a newer protocol the repo has not adopted. `PROTOCOL_CHANGES.md` is for catching up on versions the repo already has.

## Follow-ups (not this change)

- The shared `github-issues-workflow` skill should tell bots to do this catch-up at the start of work and remember the new version. That is a separate change.
- Do not run PPU in this work; do not roll 1.17 out to other repos here.

## Decisions

- 2026-11-30: JTS approved a pull-based catch-up list plus a start-of-work check, after asking how to get bots updates only when relevant, without waking all bots on every update (sometimes several updates land while a bot is idle).
- 2026-11-30: Do not run PPU in this work. The shared skill update is separate.
