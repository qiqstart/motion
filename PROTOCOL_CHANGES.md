# Protocol changes

Bots: when a repo's COLLABORATION_VERSION is newer than the last version you used, read only the entries between them.

## 1.21

A PR's base must be the default branch (main). Never stack PRs and never target another PR's branch. When work depends on another PR, wait for it to merge, or open a `merge-chain` issue and base every PR on main. Stacked PRs merged into dead parent branches never reach main.

## 1.20

The 1.19 exception is withdrawn. Protocol-update PRs are merged only by the owner (via `scripts/merge-protocol-updates.sh` or the Repo Admin Scripts button). Agents must not merge them or spend effort on them. The usage-postpone guidance for heavy work still applies.

## 1.19

An agent may merge a protocol-update PR in its repo without asking (identify by the `protocol-update` label, or the PPU title `docs: protocol <ver> update (#N)` / branch `agent/<n>-protocol-<ver>`). Use the same guards and oldest-first order as `scripts/merge-protocol-updates.sh`. Do not close superseded PRs; never merge any other PR this way; don't report routine protocol merges.

Before merging or starting heavy work, postpone if usage is about to run out (under ~10% of the included allowance). Actions: `gh api 'users/{username}/settings/billing/usage?year=YYYY&month=M'` (needs the `user` scope; Pro is $18/month ≈ 3,000 Linux minutes). If you can't check, don't block. Bot plan usage and Vercel: only if your environment can report remaining usage.

## 1.18

A warn-only GitHub Action (`.github/workflows/protocol-version-check.yml`, ubuntu-latest) compares the PR body's `Collaboration version:` line to the public `qiqstart/protocol-version` repo (raw `COLLABORATION_VERSION`, no token). Missing or older → a warning and job summary, not a failure (set `STRICT=true` later to fail). If the published version can't be read, it notices and passes. After a protocol bump, update `protocol-version` by PR with a scrubbed `PROTOCOL_CHANGES.md`.

## 1.17

Every protocol bump must add an entry here (newest first, 1–4 plain lines on what a bot must now do differently). When a repo's `COLLABORATION_VERSION` is newer than the last version you used, read only the entries between them, then remember the new version.

## 1.16

Add `docs/progress.d/<issue>-<slug>.md` instead of editing `docs/progress-log.md`. Compile at release time with `scripts/compile-progress.sh` (not on every merge). Pre-1.16 PRs that edit `progress-log.md` are still OK. Read uncompiled fragments first, then the top of the compiled log.

## 1.15

Add `docs/changelog.d/<issue>-<slug>.md`; never edit `docs/changelog.md` directly. Compile at release time with `scripts/compile-changelog.sh` (not on every merge). Pre-1.15 PRs that edit `changelog.md` are still OK.

## 1.14

Use the standard deploy scripts: `scripts/deploy-web.sh` and `scripts/deploy-devices.sh` (preview by default; `--apply` acts). Prod deploys need JTS's explicit yes. Device workflows: `jts-mac` self-hosted, `workflow_dispatch` only, never on push.

## 1.13

Each repo keeps `docs/progress-log.md` (newest first). `scripts/push-protocol-update.sh` creates a starter log if missing, and never overwrites an existing one. When a PR is finished, add the `ready-to-merge` label and remove it on new changes or blockers; it is a signal, not permission to merge.

## 1.12

Existing repos join the protocol only via `scripts/push-protocol-update.sh --repo` (dry run, then `--apply`), never by hand. The script also detects unlabeled protocol PRs. New web apps created with `scripts/new-web-project.sh` start on the protocol.

## 1.11

Do not open protocol-update PRs by hand. They are pushed to all repos by `scripts/push-protocol-update.sh` (run from project-template).

## 1.10

`AGENTS.md` carries a short core-rules summary so it works as a one-line entry point. Prefer `scripts/` over manual steps. Repos not on the protocol get protocol files from project-template main via a protocol-update PR.

## 1.9

Don't message JTS about routine protocol-update PRs (opening, merging, or version bumps). Only tell him about failures, conflicts, or action he needs to take.

## 1.8

Label protocol-update PRs `protocol-update`; JTS merges them with `scripts/merge-protocol-updates.sh`. Every PR body has `Depends-on: #N` or `none`, and the `blocked-by` label while deps are open. Report the full dependency chain when a PR is waiting, using `scripts/pr-dependencies.sh`. New or changed scripts and workflows get a short blurb and a `docs/changelog.md` entry.

## 1.7

Read only the platform standards doc for the current platform. iOS: show the version in Settings, bump it every deploy, keep a public changelog, disclose security fixes only in general terms, and deep-link Settings to the changelog. Web: home screen icon and title (stub).

## 1.6

The core protocol is shorter; details live in `docs/collaboration/`. `AGENTS.md` is a pointer. A glossary was added. No rule changes.

## 1.5

Write merge order in arrows. Server code must be deploy-safe (no 5xx if deployed before its migration). Unblock dependents when you finish. PR bodies include "Merges with" and install lines, known CI noise, real issue links, and throwaway DB branches.

## 1.4

PRs that need a migration or other manual step are drafts, start with `⚠️ DO NOT MERGE until: <steps>`, and have the `needs-manual-step` label.

## 1.3

Check the one-line `COLLABORATION_VERSION` file first, at most once a day. Read `COLLABORATION.md` only if it is newer.

## 1.2

Check for a newer protocol at the start of a work session and before claiming an issue. Every PR body records the protocol version used (`Collaboration version: <ver>`).

## 1.1

Web apps must work when added to an iPhone home screen: `apple-touch-icon`, `apple-mobile-web-app-title`, a web app manifest, and icons served from the site root.
