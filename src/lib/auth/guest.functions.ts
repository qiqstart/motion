import { createServerFn } from "@tanstack/react-start";
import { issueGuestId } from "./guest.server";

/** Start or resume a guest studio for this browser. No account. */
export const startGuest = createServerFn({ method: "POST" }).handler(async () => {
  return { id: issueGuestId() };
});
