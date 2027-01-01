Status: superseded by docs/studio-gaps-2027-01-01.md (2027-01-01)

# Guest mode

A visitor can use Motion on one browser without Google or email. Pages stay on that browser. They are not a shared account, and they do not move into an account if the visitor signs in later.

## How it works

- Continue as guest sets a `motion_guest` cookie. The value is `guest_` plus a random UUID. Anything else is ignored.
- Page rows use that id in the existing `pages.user_id` text column. No migration and no foreign key.
- A real session wins over the cookie. Signing in shows that account's pages, not the guest pages.
- No session and no valid guest cookie still cannot read or write pages. Auth off plus a real database still refuses the shared `dev-user`.
- MCP does not read the guest cookie. A caller with no session stays unauthorized.

## Decisions

- 2026-12-29: Guest mode is per browser, not a shared studio, and guest pages are not imported on sign-in.
- 2026-12-29: Google sign-in stays broken until its own OAuth setup. Guest mode does not replace that.
