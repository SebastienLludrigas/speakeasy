import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-speakeasy",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

function me() {
  return env.authenticatedContext("me", { allowed: true }).firestore();
}

async function seed(path: string): Promise<void> {
  await env.withSecurityRulesDisabled(async (admin) => {
    await admin.firestore().doc(path).set({ seeded: true });
  });
}

describe("firestore.rules", () => {
  it("lets me write and read my own user document", async () => {
    await assertSucceeds(me().doc("users/me").set({ uiLanguage: "fr" }));
    await assertSucceeds(me().doc("users/me").get());
  });

  it("lets me write, read and list the records under my user document", async () => {
    await assertSucceeds(me().doc("users/me/sessions/s1").set({ status: "ready" }));
    await assertSucceeds(me().doc("users/me/sessions/s1").get());
    await assertSucceeds(me().collection("users/me/sessions").get());
    await assertSucceeds(me().doc("users/me/sessions/s1/detail/main").set({ turns: [] }));
  });

  it("refuses another user's data", async () => {
    await seed("users/other");
    await seed("users/other/sessions/s1");
    await assertFails(me().doc("users/other").get());
    await assertFails(me().doc("users/other").set({ uiLanguage: "en" }));
    await assertFails(me().doc("users/other/sessions/s1").get());
    await assertFails(me().collection("users/other/sessions").get());
  });

  it("refuses a signed-in user without the allowed claim", async () => {
    await seed("users/me");
    const unclaimed = env.authenticatedContext("me").firestore();
    await assertFails(unclaimed.doc("users/me").get());
    await assertFails(unclaimed.doc("users/me").set({ uiLanguage: "en" }));
    await assertFails(unclaimed.doc("users/me/sessions/s1").set({ status: "ready" }));
  });

  it("refuses a claim that is not exactly true", async () => {
    const wrongClaim = env.authenticatedContext("me", { allowed: "yes" }).firestore();
    await assertFails(wrongClaim.doc("users/me").set({ uiLanguage: "en" }));
  });

  it("refuses a visitor", async () => {
    await seed("users/me");
    const visitor = env.unauthenticatedContext().firestore();
    await assertFails(visitor.doc("users/me").get());
    await assertFails(visitor.doc("users/me").set({ uiLanguage: "en" }));
  });

  it("refuses anything outside the users collection", async () => {
    await assertFails(me().doc("elsewhere/doc").set({ any: "thing" }));
    await assertFails(me().doc("elsewhere/doc").get());
  });
});
