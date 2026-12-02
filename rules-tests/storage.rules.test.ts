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
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});
beforeEach(() => env.clearStorage());
afterAll(() => env.cleanup());

function me() {
  return env.authenticatedContext("me", { allowed: true }).storage();
}

async function seed(path: string): Promise<void> {
  await env.withSecurityRulesDisabled(async (admin) => {
    await admin.storage().ref(path).putString("seeded");
  });
}

describe("storage.rules", () => {
  it("lets me write and read a file under my own folder", async () => {
    await assertSucceeds(me().ref("users/me/sessions/s1/voice.webm").putString("voice").then());
    await assertSucceeds(me().ref("users/me/sessions/s1/voice.webm").getDownloadURL());
  });

  it("refuses another user's files", async () => {
    await seed("users/other/sessions/s1/voice.webm");
    await assertFails(me().ref("users/other/sessions/s1/voice.webm").getDownloadURL());
    await assertFails(me().ref("users/other/sessions/s2/voice.webm").putString("voice").then());
  });

  it("refuses a signed-in user without the allowed claim", async () => {
    await seed("users/me/sessions/s1/voice.webm");
    const unclaimed = env.authenticatedContext("me").storage();
    await assertFails(unclaimed.ref("users/me/sessions/s1/voice.webm").getDownloadURL());
    await assertFails(unclaimed.ref("users/me/sessions/s2/voice.webm").putString("voice").then());
  });

  it("refuses a visitor", async () => {
    await seed("users/me/sessions/s1/voice.webm");
    const visitor = env.unauthenticatedContext().storage();
    await assertFails(visitor.ref("users/me/sessions/s1/voice.webm").getDownloadURL());
    await assertFails(visitor.ref("users/me/sessions/s2/voice.webm").putString("voice").then());
  });

  it("refuses anything outside the users folder", async () => {
    await assertFails(me().ref("elsewhere/file.txt").putString("any").then());
  });
});
