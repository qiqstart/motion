import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseGuestId, resolveActorId } from "./guest.ts";

const guest = "guest_11111111-2222-4333-8444-555555555555";

describe("parseGuestId", () => {
  it("accepts an issued guest id", () => {
    assert.equal(parseGuestId(guest), guest);
  });

  it("rejects the shared dev user and junk", () => {
    assert.equal(parseGuestId("dev-user"), null);
    assert.equal(parseGuestId("guest_nope"), null);
    assert.equal(parseGuestId(null), null);
  });
});

describe("resolveActorId", () => {
  const base = {
    sessionUserId: null as string | null,
    guestId: null as string | null,
    authConfigured: true,
    databaseConfigured: true,
    devUserId: "dev-user",
  };

  it("prefers a signed-in session over a guest cookie", () => {
    assert.deepEqual(resolveActorId({ ...base, sessionUserId: "user-1", guestId: guest }), {
      id: "user-1",
    });
  });

  it("uses a guest cookie when nobody is signed in", () => {
    assert.deepEqual(resolveActorId({ ...base, guestId: guest }), { id: guest });
  });

  it("does not share the dev user on a real database", () => {
    assert.deepEqual(resolveActorId({ ...base, authConfigured: false }), { error: "fail_closed" });
  });

  it("keeps the dev user only with auth off and no database", () => {
    assert.deepEqual(
      resolveActorId({ ...base, authConfigured: false, databaseConfigured: false }),
      { id: "dev-user" },
    );
  });

  it("stays unauthorized when there is no session and no guest", () => {
    assert.deepEqual(resolveActorId(base), { error: "unauthorized" });
  });
});
