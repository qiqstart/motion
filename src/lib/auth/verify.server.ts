import { getRequest } from "@tanstack/react-start/server";
import { gateIdentityEnabled } from "./gate-identity.server";
import { resolveActorId } from "./guest";
import { readGuestId } from "./guest.server";
import { auth, authConfigured } from "./server";

/**
 * Server-side session resolution (server-only).
 *
 * Because this app runs its OWN Better Auth at same-origin `/api/auth/*`, the
 * session cookie is sent with every request to this app — server functions AND
 * SSR loaders included. So we resolve the user straight from the request cookies
 * via `auth.api.getSession` (no client-minted JWT needed). Never trust a
 * client-supplied user id — only the result of this verification.
 */

/** True when a real database is configured server-side. */
const databaseConfigured = Boolean(process.env.DATABASE_URL?.trim());

/** Re-export so callers can branch on it without importing `server.ts`. */
export { authConfigured };

if (databaseConfigured && !authConfigured) {
  console.error(
    "[auth] DATABASE_URL is set but auth is disabled (VITE_AUTH_ENABLED=false) " +
      "— requireUserId() will reject every request (fail closed) rather than " +
      "share one dev user on a real database.",
  );
}

/** Dev fallback user id, used only when auth is disabled (VITE_AUTH_ENABLED=false). */
export const DEV_USER_ID = "dev-user";

/**
 * Thrown by `requireUserId` when the caller has no valid session. Carries
 * `status: 401`; the message is a stable contract — match
 * `err.message === "Unauthorized"` client-side to send the visitor to sign-in.
 */
export class UnauthorizedError extends Error {
  readonly status = 401;
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export type VerifiedUser = { id: string; email: string | null };

/**
 * Resolve the signed-in user from the current request, or `null` when auth isn't
 * configured / nobody is signed in. Safe to call from server functions and SSR
 * loaders.
 *
 * `bearerToken` is for the LIVE PREVIEW: the app runs in a partitioned iframe
 * whose cookies don't reach the server, so `authMiddleware` forwards the session
 * as a bearer token, which we present as `Authorization: Bearer …` (the `bearer`
 * plugin resolves it). When deployed no token is passed and the cookie is used.
 */
export async function getSessionUser(
  bearerToken?: string,
): Promise<VerifiedUser | null> {
  if (!authConfigured && !gateIdentityEnabled()) return null;
  const request = getRequest();
  if (!request) return null;
  let headers = request.headers;
  if (bearerToken) {
    headers = new Headers(request.headers);
    headers.set("Authorization", `Bearer ${bearerToken}`);
  }
  const session = await auth.api.getSession({ headers });
  if (!session?.user) return null;
  return { id: session.user.id, email: session.user.email ?? null };
}

/**
 * Resolve the current user id for a server function, or throw when unauthorized.
 * Prefer `authMiddleware` (`./middleware`), which calls this for you.
 * - Signed in -> that session's user id (a guest cookie does not override it).
 * - Guest cookie -> that browser's guest id. Never the shared dev user.
 * - Auth disabled + no database and no guest -> the shared dev user id.
 * - Auth disabled + database, no guest -> throw (fail closed).
 * - Auth enabled, no session, no guest -> `UnauthorizedError`.
 */
export async function requireUserId(bearerToken?: string): Promise<string> {
  let sessionUserId: string | null = null;
  if (authConfigured || gateIdentityEnabled()) {
    const user = await getSessionUser(bearerToken);
    sessionUserId = user?.id ?? null;
  }
  const decision = resolveActorId({
    sessionUserId,
    guestId: readGuestId(),
    authConfigured: authConfigured || gateIdentityEnabled(),
    databaseConfigured,
    devUserId: DEV_USER_ID,
  });
  if ("id" in decision) return decision.id;
  if (decision.error === "fail_closed") {
    throw new Error(
      "Auth is disabled (VITE_AUTH_ENABLED=false) but DATABASE_URL is set — " +
        "refusing to fall back to the shared dev user against a real database.",
    );
  }
  throw new UnauthorizedError();
}
