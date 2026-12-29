/** Cookie that names this browser's guest studio. Not a shared account. */
export const GUEST_COOKIE = "motion_guest";

const GUEST_ID = /^guest_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Accept only ids this app issued. Anything else is ignored. */
export function parseGuestId(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const id = value.trim();
  return GUEST_ID.test(id) ? id : null;
}

export function createGuestId(): string {
  return `guest_${crypto.randomUUID()}`;
}

export type ActorDecision =
  | { id: string }
  | { error: "unauthorized" | "fail_closed" };

/**
 * Who owns the rows for this request.
 * A real session wins. A guest cookie is next, and it is never the shared dev user.
 * With no session and no guest: the dev user only when auth is off and there is no database.
 */
export function resolveActorId(input: {
  sessionUserId: string | null;
  guestId: string | null;
  authConfigured: boolean;
  databaseConfigured: boolean;
  devUserId: string;
}): ActorDecision {
  if (input.sessionUserId) return { id: input.sessionUserId };
  const guestId = parseGuestId(input.guestId);
  if (guestId) return { id: guestId };
  if (!input.authConfigured) {
    if (input.databaseConfigured) return { error: "fail_closed" };
    return { id: input.devUserId };
  }
  return { error: "unauthorized" };
}
