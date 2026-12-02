import { appUrl, expect, readCollection, signIn, test } from "./fixtures";

/** Every route with the title its screen shows in English. */
const screens = [
  ["/", "Home"],
  ["/speak", "Speak"],
  ["/speak/live", "Conversation"],
  ["/sessions/any", "Session review"],
  ["/drills", "Drills"],
  ["/drills/done", "Drills done"],
  ["/shadowing", "Shadowing"],
  ["/shadowing/any", "Shadowing practice"],
  ["/progress", "Progress"],
  ["/settings", "Settings"],
] as const;

test.describe("criterion 6: languages", () => {
  test("the interface starts in French", async ({ page }) => {
    await page.goto("/signin");
    await expect(page.getByRole("button", { name: "Continuer avec Google" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });

  test("the sign-in screen has its own switch, kept after a reload", async ({ page }) => {
    await page.goto("/signin");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.reload();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    await page.getByRole("button", { name: "Français" }).click();
    await expect(page.getByRole("button", { name: "Continuer avec Google" })).toBeVisible();
  });

  test("the first sign-in stores the settings, with the target and native languages", async ({
    page,
  }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { level: 1, name: "Accueil" })).toBeVisible();
    await expect.poll(() => readCollection("users")).toEqual([
      {
        uiLanguage: "fr",
        targetLanguage: "en-US",
        nativeLanguage: "fr",
        defaultDifficulty: "natural",
        priorityFamily: "work",
        sessionMinutes: "15",
      },
    ]);
  });

  test("switching to English in Settings changes every screen, and holds after a reload", async ({
    page,
  }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
    await expect(page.getByText("Interface language")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

    for (const [path, title] of screens) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    }

    await page.goto("/");
    const navigation = page.getByRole("navigation");
    for (const label of ["Home", "Speak", "Drills", "Shadowing", "Progress"]) {
      await expect(navigation.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    await page.goto("/settings");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  });

  test("Settings keeps the session length, the priority family and the default difficulty", async ({
    page,
  }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    await expect(page.getByRole("radio", { name: "15 min" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Travail" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Naturel" })).toBeChecked();

    await page.getByRole("radio", { name: "20 min" }).click();
    await page.getByRole("radio", { name: "Quotidien" }).click();
    await page.getByRole("radio", { name: "Exigeant" }).click();
    await expect
      .poll(() => readCollection("users"))
      .toEqual([
        expect.objectContaining({
          sessionMinutes: "20",
          priorityFamily: "everyday",
          defaultDifficulty: "demanding",
        }),
      ]);

    await page.reload();
    await expect(page.getByRole("radio", { name: "20 min" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Quotidien" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Exigeant" })).toBeChecked();
  });

  test("a typed session length is saved by itself after a pause, and Settings says so", async ({
    page,
  }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    const typed = page.getByRole("spinbutton", { name: "Ou une durée libre" });
    const saved = page.getByText("Enregistré ✓");
    await expect(page.getByRole("button", { name: "Enregistrer" })).toHaveCount(0);

    await typed.pressSequentially("25");
    await expect(saved).toBeVisible();
    expect(await readCollection("users")).toEqual([
      expect.objectContaining({ sessionMinutes: "25" }),
    ]);
    await expect(page.getByRole("radio", { name: "15 min" })).not.toBeChecked();

    await page.reload();
    await expect(typed).toHaveValue("25");

    await page.getByRole("radio", { name: "30 min" }).click();
    await expect(typed).toHaveValue("");
    await expect(saved).toBeHidden();
    await expect
      .poll(() => readCollection("users"))
      .toEqual([expect.objectContaining({ sessionMinutes: "30" })]);
  });

  test("an invalid typed session length shows a message and isn't saved, nor a value on the way to it", async ({
    page,
  }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    const typed = page.getByRole("spinbutton", { name: "Ou une durée libre" });
    const message = page.getByText("Choisis une durée de 5 à 60 minutes.");

    // 10 is valid on the way to 100, and must not be saved.
    await typed.pressSequentially("100");
    await expect(message).toBeVisible();
    await expect(page.getByText("Enregistré ✓")).toBeHidden();

    // Writes are sent in order: once this one is stored, an earlier one would be too.
    await page.getByRole("radio", { name: "Quotidien" }).click();
    await expect
      .poll(() => readCollection("users"))
      .toEqual([expect.objectContaining({ priorityFamily: "everyday", sessionMinutes: "15" })]);

    await page.getByRole("radio", { name: "20 min" }).click();
    await expect(message).toBeHidden();
    await expect(typed).toHaveValue("");
  });

  test("the language is remembered on another device", async ({ page, browser }) => {
    await signIn(page);
    await page.getByRole("link", { name: "Réglages" }).click();
    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();

    const otherDevice = await browser.newContext({ baseURL: appUrl });
    const otherPage = await otherDevice.newPage();
    await otherPage.goto("/signin");
    await expect(otherPage.getByRole("button", { name: "Continuer avec Google" })).toBeVisible();
    await signIn(otherPage);
    await expect(otherPage.getByRole("heading", { level: 1, name: "Home" })).toBeVisible();
    await otherDevice.close();
  });
});
