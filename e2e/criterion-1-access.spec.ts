import { expect, publishNewVersion, setFirestoreRules, signIn, test } from "./fixtures";

test.describe("criterion 1: access", () => {
  test("a visitor is sent to the sign-in screen", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/signin");
    await expect(page.getByRole("button", { name: "Continuer avec Google" })).toBeVisible();
  });

  test("the allowed account signs in and lands on Home", async ({ page }) => {
    await signIn(page);
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1, name: "Accueil" })).toBeVisible();
  });

  test.describe("another account", () => {
    test.use({ expectedConsoleErrors: [/status of 400/] });

    test("is refused, and the refusal names its email", async ({ page }) => {
      await signIn(page, "stranger@example.com");
      await expect(page.getByRole("alert")).toHaveText(
        "stranger@example.com n'a pas accès à Speakeasy. Connecte-toi avec le compte du propriétaire.",
      );
      await expect(page).toHaveURL("/signin");
      await page.goto("/");
      await expect(page).toHaveURL("/signin");
    });
  });

  test("the Google button lets me pick the account, so that a refused one isn't taken again", async ({
    page,
  }) => {
    await page.goto("/signin");
    await page.getByRole("button", { name: "Continuer avec Google" }).click();
    await page.waitForURL(/\/emulator\/auth\/handler/);
    const asked = new URL(page.url()).searchParams.get("customParameters");
    expect(JSON.parse(asked ?? "{}")).toEqual({ prompt: "select_account" });
  });

  test("an account that can't read its data is signed out, with a message", async ({ page }) => {
    const nothingAllowed = `rules_version = '2';
      service cloud.firestore { match /databases/{database}/documents {
        match /{document=**} { allow read, write: if false; }
      } }`;
    await setFirestoreRules(nothingAllowed);
    try {
      await signIn(page);
      await expect(page.getByRole("alert")).toHaveText("La connexion n'a pas abouti. Réessaie.");
      await expect(page).toHaveURL("/signin");
    } finally {
      await setFirestoreRules();
    }
  });

  test("I sign out from Settings", async ({ page }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    await page.getByRole("button", { name: "Se déconnecter" }).click();
    await expect(page).toHaveURL("/signin");
    await page.goto("/");
    await expect(page).toHaveURL("/signin");
  });

  test("the manifest, its icons and the service worker are served", async ({ page }) => {
    await page.goto("/signin");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const response = await page.request.get(href ?? "");
    expect(response.ok()).toBe(true);
    const manifest = (await response.json()) as {
      name: string;
      display: string;
      background_color: string;
      icons: { src: string; sizes: string }[];
    };
    expect(manifest.name).toBe("Speakeasy");
    expect(manifest.display).toBe("standalone");
    expect(manifest.background_color).toBe("#FAF9F5");
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(
      expect.arrayContaining(["192x192", "512x512"]),
    );
    for (const icon of manifest.icons) {
      expect((await page.request.get(icon.src)).ok(), icon.src).toBe(true);
    }
    const worker = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return registration.active?.scriptURL;
    });
    expect(worker).toMatch(/\/sw\.js$/);
  });

  test.describe("the service worker", () => {
    test.use({ expectedConsoleErrors: [/status of 404/] });

    test("answers the app's own paths and leaves Firebase's sign-in paths alone", async ({
      page,
    }) => {
      await page.goto("/signin");
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

      // Hosting has nothing at this path on the emulators, and the worker must not answer for it.
      const signInPath = await page.goto("/__/auth/handler");
      expect(signInPath?.status()).toBe(404);
      expect(signInPath?.fromServiceWorker()).toBe(false);

      const appPath = await page.goto("/progress");
      expect(appPath?.status()).toBe(200);
      expect(appPath?.fromServiceWorker()).toBe(true);
      await expect(page).toHaveURL("/signin");
    });
  });

  test("after a deployment a banner offers the new version, and the app never reloads by itself", async ({
    page,
  }) => {
    await page.goto("/signin");
    await page.evaluate(() => navigator.serviceWorker.ready);
    const unpublish = await publishNewVersion();
    try {
      // The browser looks for a new version when the app is opened.
      await page.goto("/signin");
      await page.evaluate(() => document.body.setAttribute("data-not-reloaded", ""));
      const banner = page.getByRole("status").filter({ hasText: "Nouvelle version disponible" });
      await expect(banner).toBeVisible();
      await expect(page.locator("body[data-not-reloaded]")).toHaveCount(1);

      await banner.getByRole("button", { name: "Recharger" }).click();
      await expect(page.locator("body[data-not-reloaded]")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Continuer avec Google" })).toBeVisible();
      await expect(banner).toBeHidden();
    } finally {
      await unpublish();
    }
  });

  test("the bottom bar shows under 900 px and the sidebar from 900 px", async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { level: 1, name: "Accueil" })).toBeVisible();
    const phone = (page.viewportSize()?.width ?? 0) < 900;
    await expect(page.getByTestId("bottom-bar")).toBeVisible({ visible: phone });
    await expect(page.getByTestId("sidebar")).toBeVisible({ visible: !phone });
  });
});
