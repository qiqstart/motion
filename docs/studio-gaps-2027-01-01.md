Status: current as of 2027-01-01

# Claim, share, export, and trash

Guest pages now move onto an account at sign-in. A page can have one read-only link. The open page can be exported as Markdown. Delete moves a page into trash instead of removing it.

## How it works

- When a signed-in request still has a `motion_guest` cookie, every page row for that guest id is moved to the account, then the cookie is cleared. A real session still wins. No cookie and no session still cannot read pages.
- Share stores an unguessable `share_token` on the page. `/s/<token>` reads that page only, with no session. Stop sharing, or trash, clears the token.
- Export builds Markdown in the browser from the blocks already on the page. It does not call the server.
- Delete sets `deleted_at` on the page and its subpages and clears their share tokens. Restore clears `deleted_at`. Forever deletes that trashed row. The sidebar lists up to 40 trashed pages.

## Decisions

- 2027-01-01: Guest pages are imported on sign-in. This replaces the 2026-12-29 decision that they stay separate.
- 2027-01-01: A share link is one page, read only. It is not a shared studio.
- 2027-01-01: Trash is a soft delete. Forever is the hard delete.
