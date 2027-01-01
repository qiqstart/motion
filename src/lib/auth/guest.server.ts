import { getCookie, setCookie } from "@tanstack/react-start/server";
import { createGuestId, GUEST_COOKIE, parseGuestId } from "./guest";

const YEAR_SECONDS = 60 * 60 * 24 * 400;

/** Guest id from the request cookie, or null when missing or forged. */
export function readGuestId(): string | null {
  try {
    return parseGuestId(getCookie(GUEST_COOKIE));
  } catch {
    return null;
  }
}

/** Reuse this browser's guest id, or issue a new one and set the cookie. */
export function issueGuestId(): string {
  const existing = readGuestId();
  if (existing) return existing;
  const id = createGuestId();
  setCookie(GUEST_COOKIE, id, {
    path: "/",
    httpOnly: false,
    secure: true,
    sameSite: "lax",
    maxAge: YEAR_SECONDS,
  });
  return id;
}

/** Drop the guest cookie after its pages move onto a signed-in account. */
export function clearGuestCookie(): void {
  setCookie(GUEST_COOKIE, "", {
    path: "/",
    httpOnly: false,
    secure: true,
    sameSite: "lax",
    maxAge: 0,
  });
}
