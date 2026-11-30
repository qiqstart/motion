Collaboration prompt version: 1.19 (2026-11-30)

Changelog (newest first; if one version behind, read only new lines):
- 1.19: Agents may merge protocol-update PRs in the repo without asking (same ID and guards as MPU; oldest first; never any other PR). Don't report routine protocol merges. Before merging or starting heavy work, postpone if usage is about to run out (~10% left); see Usage check.
- 1.18: A warn-only GitHub Action (.github/workflows/protocol-version-check.yml, ubuntu-latest) compares the PR body's Collaboration version: line to the public qiqstart/protocol-version repo (raw COLLABORATION_VERSION, no token). Missing or older → a warning and job summary, not a failure (set STRICT=true later to fail). If the published version can't be read, it notices and passes. After a protocol bump, update protocol-version by PR with a scrubbed PROTOCOL_CHANGES.md.
Older: see PROTOCOL_CHANGES.md and docs/collaboration/changelog-full.md

Apply: if AGENTS.md says "Collaboration prompt version: 1.19" or higher, skip. Else apply and set that line in AGENTS.md.
Updates: ≤1×/day, check COLLABORATION_VERSION (no token):
  https://raw.githubusercontent.com/qiqstart/protocol-version/main/COLLABORATION_VERSION
If newer, read PROTOCOL_CHANGES.md from that repo (or this file) and apply changelog above yours. Can't check? Keep version and say so in PR.
Catch-up: when this repo's COLLABORATION_VERSION is newer than the last version you used, read only the PROTOCOL_CHANGES.md entries between them.
PRs: the protocol-version-check workflow (ubuntu-latest, timeout 2m) warns when Collaboration version: is missing or older than the published version; it never fails unless STRICT=true.
Protocol bumps: every bump must add a PROTOCOL_CHANGES.md entry (newest first, 1–4 plain lines on what a bot must now do differently). After a bump is merged, update the public qiqstart/protocol-version repo by PR (COLLABORATION_VERSION plus a scrubbed PROTOCOL_CHANGES.md). Do not edit that repo's main by hand. Scrub rule: no private repo names, no owner names or machine labels, no bundle IDs, no Vercel team names or IDs, no internal URLs. Until the PROTOCOL_PUBLISH_TOKEN secret exists on this template, that update is always a manual PR.

Glossary: PR=pull request, repo=repository, env=environment variables, prod=production, migr=DB migration, DNM=do not merge, WIP=work in progress, AC=acceptance criteria.

Progress log: PRs add docs/progress.d/<issue>-<slug>.md instead of editing docs/progress-log.md. Compile at release time with scripts/compile-progress.sh. Read uncompiled fragments first, then the top 3–5 compiled entries. Details: docs/collaboration/progress-log-fragments-2026-11-30.md. This file is the protocol source of truth.

Basics
- GitHub is the source of truth. Any agent must pick up work from the repo alone.

Issues
- Every bug, feature, feedback, follow-up = GitHub issue. No task lists only in chat.
- Format: Title, Goal, Details (quote source), AC, Out of scope.
- Labels: bug, feature, in-progress (create if missing).
- Protocol-update PRs: label protocol-update only (PPU title `docs: protocol <ver> update (#N)`, branch `agent/<n>-protocol-<ver>`). Push via scripts/push-protocol-update.sh (dry-run then --apply). Never open by hand. An agent may merge these in its repo without asking, oldest first, same guards as scripts/merge-protocol-updates.sh (mergeable, not draft/DNM/needs-manual-step; red Actions-billing checks are OK). Prefer that script with `--repo <name> --all`. Don't close superseded PRs; merge sequentially. Never merge any other PR this way. Don't message JTS about routine ones (only failures/conflicts/action needed).
- Close duplicates with a link. Unclear? Ask in the issue. Use real links only.

Docs
- docs/<topic>-YYYY-MM-DD.md. Line 1: "Status: current as of YYYY-MM-DD" (or proposal/accepted).
- Never rewrite; new dated file + superseded line on old. End with ## Decisions. Via PR unless JTS asks for direct push.

Claiming
- Comment "Claimed by <name>", add in-progress. One agent per issue.
- Blocked/stopping: comment why, remove in-progress.

PRs
- Never push to main or force-push. Only JTS merges, except an agent may merge a protocol-update PR as above.
- Finished? Add ready-to-merge + a docs/progress.d/<issue>-<slug>.md fragment. Remove the label on new changes or blockers.
- Branch: agent/<issue#>-<short-name> off latest main. Small (<~300 lines).
- Off-limits unless issue says: auth, CI, prod env/secrets, migr (need explicit OK + backup).
- Deploy-safe: code before its migr must not 5xx (empty fallback or 409).
- New/changed script or workflow: ~30s blurb in guide/README + a fragment at docs/changelog.d/<issue>-<slug>.md (compiled into docs/changelog.md at release time with scripts/compile-changelog.sh; do not edit docs/changelog.md). Details: docs/collaboration/changelog-fragments-2026-11-28.md.
- Format: docs/collaboration/pr-format.md.

Usage check
- Before merging a protocol-update PR or starting heavy work (especially GitHub-hosted Actions, including macOS runners), postpone if usage is about to run out (under ~10% of the included allowance). Leave the PR, add a progress-log fragment, retry later.
- Actions: `gh api /users/qiqstart/settings/billing/usage?year=YYYY&month=M` (or `/usage/summary`). Needs the `user` scope. The old `/settings/billing/actions` endpoint is shut down. qiqstart is GitHub Pro: $18/month included compute (≈ 3,000 standard Linux minutes; macOS is ~$0.062/min). If the call fails (missing scope), don't block.
- Grok Bot / other bot plan usage: if your environment can report it, postpone when under ~10%.
- Vercel Hobby remaining limits are not reliably checkable from typical agent tools; don't block unless you can see remaining quota.

DNM / Merge order
- Needs migr, prod secret, backfill, or manual step? Draft + "⚠️ DO NOT MERGE until: <steps>" + needs-manual-step label. Details: docs/collaboration/dnm-and-merge-order.md.
- Every PR body: `Depends-on: #N` or `none`. Blocked-by label while deps open.
- Full chain when reporting waits. Use scripts/pr-dependencies.sh.

Deploys
- Prod deploys need JTS's explicit yes. Never deploy to production unasked.
- Web: `scripts/deploy-web.sh --repo <name> --env prod|preview [--ref main]` (preview by default; `--apply` deploys). `VERCEL_TOKEN` or `VERCEL_DEPLOY_TOKEN`; team link2-me-team.
- Devices: `scripts/deploy-devices.sh --repo <name> --ref main|<PR#> --devices all|iphone|ipad|mac|build [--fresh]` (preview by default; `--apply` dispatches). Standard workflow: `scripts/templates/deploy-devices.yml` → `.github/workflows/deploy-devices.yml` in the app repo. `workflow_dispatch` only, self-hosted label `jts-mac`, never on push. Default keeps app data; `--fresh` reinstalls clean.

Platform standards
Read only the doc for the current platform.

| Platform | Doc | Covers |
|---|---|---|
| iOS | docs/collaboration/ios-standards.md | version in Settings, bump every deploy, public changelog, security-fix disclosure, Settings → changelog deep link |
| Web | docs/collaboration/web-standards.md (stub) | home screen icon and title |

New projects: docs/collaboration/new-projects.md
