import { describe, expect, it } from "vitest";
import { defaultSettings, settingsSchema } from "./records";

describe("settingsSchema", () => {
  it("accepts the default settings", () => {
    expect(settingsSchema.parse(defaultSettings)).toEqual(defaultSettings);
  });

  it("starts in French, at natural difficulty, on work, for 15 minutes", () => {
    expect(defaultSettings).toEqual({
      uiLanguage: "fr",
      targetLanguage: "en-US",
      nativeLanguage: "fr",
      defaultDifficulty: "natural",
      priorityFamily: "work",
      sessionMinutes: 15,
    });
  });

  it("refuses settings with a missing field", () => {
    const { uiLanguage: _removed, ...withoutLanguage } = defaultSettings;
    expect(settingsSchema.safeParse(withoutLanguage).success).toBe(false);
  });

  it("refuses an unknown difficulty", () => {
    const settings = { ...defaultSettings, defaultDifficulty: "brutal" };
    expect(settingsSchema.safeParse(settings).success).toBe(false);
  });

  it.each([4, 61, 15.5])("refuses a session of %s minutes", (sessionMinutes) => {
    const settings = { ...defaultSettings, sessionMinutes };
    expect(settingsSchema.safeParse(settings).success).toBe(false);
  });

  it.each([5, 60])("accepts a session of %s minutes", (sessionMinutes) => {
    const settings = { ...defaultSettings, sessionMinutes };
    expect(settingsSchema.safeParse(settings).success).toBe(true);
  });
});
