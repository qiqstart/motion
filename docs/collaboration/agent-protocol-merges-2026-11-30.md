Status: superseded by docs/collaboration/agent-protocol-merges-off-2026-11-30.md (2026-11-30)

# Agent merges of protocol-update PRs, and usage postponement (protocol 1.19)

JTS asked on 30 Nov 2026 (Asia/Jerusalem) to let bots merge protocol updates without approval, in order if several are open, and to postpone when usage is about to run out.

## Merge exception

Only JTS merges, with one exception: an agent may merge a **protocol-update** PR in its repo without asking.

Identify those PRs the way the scripts do, not by guesswork:

- `scripts/push-protocol-update.sh` opens them with label `protocol-update`, title `docs: protocol <ver> update (#N)`, and branch `agent/<n>-protocol-<ver>` (dots in the version become hyphens).
- `scripts/merge-protocol-updates.sh` also picks up unlabeled PRs whose title matches a protocol/collaboration version.

Guards and order match MPU: skip drafts, DO NOT MERGE, `needs-manual-step`, and `mergeable != MERGEABLE`. Red checks from an Actions billing block are expected and are not a reason to wait. If several protocol-update PRs are open in the repo, merge oldest first (MPU sorts by `createdAt` within the repo, which is typically lowest protocol version first). Do not close superseded PRs; PPU already skips a repo that has an open protocol PR, and MPU merges sequentially. Prefer `scripts/merge-protocol-updates.sh --repo <name> --all` from this template. Never merge any other PR this way.

Don't message JTS about routine protocol merges (protocol 1.9). Tell him only when a merge fails, conflicts, or needs his action.

## Usage check

Postpone (leave the PR, add a `docs/progress.d/` fragment, retry later) if usage is about to run out: under ~10% of the included allowance.

### GitHub Actions

The current endpoint is:

```
gh api /users/qiqstart/settings/billing/usage?year=YYYY&month=M
```

(`/usage/summary` is the public-preview aggregate.) The old `GET /users/qiqstart/settings/billing/actions` endpoint was shut down on 26 Sep 2025.

Verified 30 Nov 2026 with the qiqstart `gh` token (`gist`, `read:org`, `repo`, `workflow`): both endpoints return HTTP 404 and require the `user` scope (`X-Accepted-Oauth-Scopes: user`; `gh` suggests `gh auth refresh -h github.com -s user`). The usage endpoint also needs the enhanced billing platform and a classic PAT or `gh` OAuth token (not a fine-grained PAT).

The response is a list of usage items (`quantity`, `netAmount`, `discountAmount`), not a remaining-minutes field. Compare the current month's Actions cost against the plan's included compute. qiqstart is GitHub Pro: $18/month (equivalent to about 3,000 standard Linux minutes at $0.006/min; macOS is about $0.062/min, close to the old 10× multiplier). Postpone if under ~10% of that included compute remains (about $1.80, or ~300 Linux-minutes equivalent).

If the call fails (missing scope, or the platform is unavailable), do not block. Only postpone when you know usage is low.

A usage check was not added to `scripts/merge-protocol-updates.sh`: it is not a trivial addition (scope, dollar-based entitlement, aggregated items), and a typical `gh` token cannot call the API today.

### Grok Bot and Vercel

If your environment can report Grok Bot plan usage, postpone when it is under ~10% of the included allowance. Vercel Hobby remaining limits are not reliably checkable from typical agent tools; don't block on them unless you can see remaining quota.

## Follow-ups (not this change)

- Do not run PPU in this work; do not roll 1.19 out to other repos here.
- After this bump is merged, update the public `qiqstart/protocol-version` repo by a scrubbed PR.
- Adding the `user` scope to the qiqstart `gh` token is a separate, explicit step if JTS wants agents to check Actions usage.

## Decisions

- 2026-11-30: JTS asked for bots to merge protocol updates without approval, in order if several are open, and to postpone when usage is about to run out ([#47](https://github.com/qiqstart/project-template/issues/47)).
- 2026-11-30: Follow MPU for identification, oldest-first order, and merge guards (including not requiring green checks). Do not close superseded PRs.
- 2026-11-30: Document the usage check; do not add it to the MPU script. Threshold is ~10% of the included allowance.
