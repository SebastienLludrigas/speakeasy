import { readFile, writeFile } from "node:fs/promises";
import { expect, test as base, type Page } from "@playwright/test";

export const projectId = "demo-speakeasy";
export const appUrl = "http://127.0.0.1:5002";
export const allowedEmail = "owner@example.com";

const authEmulator = "http://127.0.0.1:9099";
const firestoreEmulator = "http://127.0.0.1:8080";
const documents = `${firestoreEmulator}/v1/projects/${projectId}/databases/(default)/documents`;

/** Empties the Auth and Firestore emulators. */
async function clearEmulators(): Promise<void> {
  const cleared = await Promise.all([
    fetch(`${authEmulator}/emulator/v1/projects/${projectId}/accounts`, { method: "DELETE" }),
    fetch(
      `${firestoreEmulator}/emulator/v1/projects/${projectId}/databases/(default)/documents`,
      { method: "DELETE" },
    ),
  ]);
  for (const response of cleared) expect(response.ok, response.url).toBe(true);
}

/**
 * WebKit's page error when a page load cuts a live Firestore stream: the
 * leaving page asks for the stream again and WebKit refuses the request.
 * It only shows in the few milliseconds after a load starts; nothing failed.
 */
const cutFirestoreStream = /Firestore\/(Listen|Write)\/channel.* due to access control checks/;

type Fixtures = {
  /** Console errors a test expects; any other error fails the test. */
  expectedConsoleErrors: RegExp[];
};

/** Every test starts on empty emulators and fails on an error in the browser console. */
export const test = base.extend<Fixtures>({
  expectedConsoleErrors: [[], { option: true }],
  page: async ({ page, expectedConsoleErrors }, use) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await clearEmulators();
    await use(page);
    const expected = [cutFirestoreStream, ...expectedConsoleErrors];
    const unexpected = errors.filter((error) => !expected.some((pattern) => pattern.test(error)));
    expect(unexpected, "errors in the browser console").toEqual([]);
  },
});

export { expect };

/**
 * Lets WebKit finish the emulator's redirect sign-in. The emulator's sign-in
 * page keeps the result in its session storage, and the app reads it through
 * an iframe of the emulator. The emulator is another origin than the app, so
 * WebKit gives that iframe a separate, empty storage. This copies the result
 * across in a cookie. The deployed app has no such gap: its sign-in pages are
 * on its own domain.
 */
function bridgeRedirectResult(): void {
  const carrier = "redirect-result";
  if (location.pathname === "/emulator/auth/handler") {
    addEventListener("pagehide", () => {
      for (const key of Object.keys(sessionStorage)) {
        if (!key.startsWith("firebase:redirectEvent:")) continue;
        const result = JSON.stringify([key, sessionStorage.getItem(key)]);
        document.cookie = `${carrier}=${encodeURIComponent(result)}; path=/`;
      }
    });
  }
  if (location.pathname === "/emulator/auth/iframe") {
    const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(`${carrier}=`));
    if (!cookie) return;
    const result = decodeURIComponent(cookie.slice(carrier.length + 1));
    const [key, value] = JSON.parse(result) as [string, string];
    sessionStorage.setItem(key, value);
    document.cookie = `${carrier}=; path=/; max-age=0`;
  }
}

/**
 * Signs in through the Auth emulator's stand-in for Google, with the redirect
 * flow: picks the account with this email, or adds it.
 */
export async function signIn(page: Page, email: string = allowedEmail): Promise<void> {
  // The stand-in's page loads its looks from CDNs; the tests need no network.
  await page.route(/^https:\/\/(unpkg\.com|fonts\.(googleapis|gstatic)\.com)\//, (route) => {
    const stylesheet = route.request().resourceType() === "stylesheet";
    return route.fulfill({ contentType: stylesheet ? "text/css" : "text/javascript", body: "" });
  });
  if (page.context().browser()?.browserType().name() === "webkit") {
    await page.addInitScript(bridgeRedirectResult);
  }
  await page.goto("/signin");
  await page.getByRole("button", { name: /Google/ }).click();
  // The page's script names the provider, then wires its buttons.
  await expect(page.locator(".js-provider-id").first()).toHaveText("Google.com");
  const account = page.locator(".js-reuse-account", { hasText: email });
  if ((await account.count()) > 0) {
    await account.click();
    return;
  }
  await page.locator("#add-account-button button").click();
  await page.locator("#email-input").fill(email);
  await page.locator("#display-name-input").fill("Sebastien");
  await page.locator("#sign-in").click();
}

type RestDocument = { fields: Record<string, Record<string, unknown>> };

/** The documents of a collection of the Firestore emulator, read with the emulator's admin rights. */
export async function readCollection(path: string): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${documents}/${path}`, {
    headers: { Authorization: "Bearer owner" },
  });
  expect(response.ok, `read ${path}`).toBe(true);
  const { documents: found = [] } = (await response.json()) as { documents?: RestDocument[] };
  return found.map(({ fields }) =>
    Object.fromEntries(
      Object.entries(fields).map(([name, value]) => [name, Object.values(value)[0]]),
    ),
  );
}

/** Gives the Firestore emulator other rules, or the project's own rules back. */
export async function setFirestoreRules(content?: string): Promise<void> {
  const rules = content ?? (await readFile(new URL("../firestore.rules", import.meta.url), "utf8"));
  const response = await fetch(`${firestoreEmulator}/emulator/v1/projects/${projectId}:securityRules`, {
    method: "PUT",
    body: JSON.stringify({ rules: { files: [{ content: rules }] } }),
  });
  expect(response.ok, "set the Firestore rules").toBe(true);
}

/**
 * Publishes a new version of the built app, as a deployment does: the service
 * worker's file changes. Returns how to take it back.
 */
export async function publishNewVersion(): Promise<() => Promise<void>> {
  const worker = new URL("../app/dist/sw.js", import.meta.url);
  const current = await readFile(worker, "utf8");
  await writeFile(worker, `${current}\n// a new version`);
  return () => writeFile(worker, current);
}
