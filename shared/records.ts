/** The record types and their zod schemas, shared by the app and the functions. */
import { z } from "zod";

export const uiLanguages = ["fr", "en"] as const;
export const difficulties = ["easy", "natural", "demanding"] as const;
export const scenarioFamilies = ["everyday", "social", "work"] as const;

/** The `users/{uid}` document. */
export const settingsSchema = z.object({
  uiLanguage: z.enum(uiLanguages),
  targetLanguage: z.string().min(2),
  nativeLanguage: z.string().min(2),
  defaultDifficulty: z.enum(difficulties),
  priorityFamily: z.enum(scenarioFamilies),
  sessionMinutes: z.int().min(5).max(60),
});

export type Settings = z.infer<typeof settingsSchema>;
export type UiLanguage = Settings["uiLanguage"];
export type Difficulty = Settings["defaultDifficulty"];
export type ScenarioFamily = Settings["priorityFamily"];

/** What a user starts with at the first sign-in. */
export const defaultSettings: Settings = {
  uiLanguage: "fr",
  targetLanguage: "en-US",
  nativeLanguage: "fr",
  defaultDifficulty: "natural",
  priorityFamily: "work",
  sessionMinutes: 15,
};
