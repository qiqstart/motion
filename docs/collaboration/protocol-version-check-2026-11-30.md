Status: accepted as of 2026-11-30

# Protocol version check (protocol 1.18)

JTS approved a warn-only GitHub Action that tells a bot when a PR's `Collaboration version:` line is behind the template, without failing the check or waking idle bots.

## Why

Protocol updates in this template only change the template. A bot may open a PR against an already-updated repo (or after several bumps) without refreshing its `Collaboration version:` line. A red check would be noisy; a warning plus a job summary is enough. Idle bots are not woken; they see the warning the next time they push or edit the PR.

This is a separate PR from [project-template#44](https://github.com/qiqstart/project-template/pull/44) (protocol 1.17, `PROTOCOL_CHANGES.md`). It branches from main (1.16) and uses 1.18 so the version numbers do not collide. Merge #44 first, then this PR; expect a short conflict fix on the version files, and add a 1.18 entry to `PROTOCOL_CHANGES.md`.

## Rule

`.github/workflows/protocol-version-check.yml` runs on `pull_request` (`opened`, `edited`, `synchronize`, `reopened`), `ubuntu-latest` only, `timeout-minutes: 2`. It fetches `COLLABORATION_VERSION` with no token from `https://raw.githubusercontent.com/qiqstart/protocol-version/main/COLLABORATION_VERSION` (public). If that read fails, the job emits a notice and passes.

It parses `Collaboration version: X` from the PR body (`scripts/protocol-version-compare.sh`, semantic compare so `1.9` < `1.10` < `1.17`). If the line is missing or older than the template, it emits a `::warning::` and a job summary:

`Protocol is now <ver>; read PROTOCOL_CHANGES.md entries newer than <pr ver> and update the PR's Collaboration version line.`

(If the line is missing, `<pr ver>` is `none`.) The job does not fail. `STRICT` defaults to false and can be turned on later via the `workflow_dispatch` input, the `PROTOCOL_CHECK_STRICT` repo variable, or the workflow env, to fail instead of warning. A fetch failure always passes, even if `STRICT` is true.

## Shipping (PPU and new repos)

Unlike `scripts/templates/deploy-devices.yml` and `compile-changelog.yml` (optional copies, not in `PROTO_FILES`), this check should run in every repo on the protocol. It therefore lives in `.github/workflows/` (so a repo created from this template gets it, same as `pr-dependency-cleanup.yml`) and is added to `PROTO_FILES` / `PROTO_RE` (so a later PPU ships it to existing repos). Only this workflow file is added, not the whole `.github/workflows/` directory (`pr-dependency-cleanup.yml` stays template-specific). The compare script is also in `PROTO_FILES`, because the workflow calls it.

Because the version is published in a public repo, private app repos can read it with no token and no access to this template.

## Publishing to protocol-version

The current released version lives in the public [qiqstart/protocol-version](https://github.com/qiqstart/protocol-version) repo (`COLLABORATION_VERSION`, a scrubbed `PROTOCOL_CHANGES.md`, and a short README). After the initial import, do not edit that repo's main by hand; open a PR.

Scrub rule for the public `PROTOCOL_CHANGES.md`: no private repo names, no owner names or machine labels, no bundle IDs, no Vercel team names or IDs, no internal URLs. Reword generically (for example "device deploy scripts" and "the owner" rather than app names or initials). `scripts/check-protocol-changes-public.sh` is a gate, not a complete scrubber; it does not list private repo names.

Until the `PROTOCOL_PUBLISH_TOKEN` secret exists on this template, every bump updates protocol-version with a manual PR. JTS's one manual step: create a fine-grained PAT limited to `qiqstart/protocol-version` (Contents: Read and write, and Pull requests: Read and write so the workflow can open a PR) and add it as the repository secret `PROTOCOL_PUBLISH_TOKEN` on project-template. Do not commit the token.

`.github/workflows/publish-protocol-version.yml` (this template only, not in `PROTO_FILES`) runs on push to main when `COLLABORATION_VERSION` or `PROTOCOL_CHANGES.md` changes, `ubuntu-latest`. If the secret is missing, it notices and passes. If the change list fails the scrub check, it notices and does not copy the file. Otherwise it opens a PR on protocol-version (it never pushes to that repo's main).

## Follow-ups (not this change)

- Do not run PPU in this work; do not roll 1.18 out to other repos here.
- Do not stack this branch on #44. After #44 merges, reconcile this PR with a regular merge from main (no force-push) and add the 1.18 `PROTOCOL_CHANGES.md` entry. The public protocol-version repo should then be updated by a scrubbed PR so it includes 1.17 and 1.18.
- Leave `STRICT` off.
- Do not create the `PROTOCOL_PUBLISH_TOKEN` secret in this work.

## Decisions

- 2026-11-30: JTS approved a warn-only pull_request check against the template's `COLLABORATION_VERSION`, as a second PR not stacked on #44.
- 2026-11-30: The check never fails unless `STRICT` is later set to true. If the published version cannot be read, notice and pass.
- 2026-11-30: JTS approved a public `qiqstart/protocol-version` repo so private repos can read the current version with no token. The Actions check fetches the raw `COLLABORATION_VERSION` from that repo, not the private template API.
- 2026-11-30: Do not create secrets in this work. Until `PROTOCOL_PUBLISH_TOKEN` is set, update protocol-version by a manual, scrubbed PR.
- 2026-11-30: Do not run PPU in this work.
