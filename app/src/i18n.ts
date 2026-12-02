/** i18next with the two translation files; the language is mirrored in local storage for the sign-in screen. */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import type { UiLanguage } from "../../shared/records";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

const storageKey = "speakeasy.uiLanguage";

function storedLanguage(): UiLanguage {
  return localStorage.getItem(storageKey) === "en" ? "en" : "fr";
}

function remember(language: string): void {
  localStorage.setItem(storageKey, language);
  document.documentElement.lang = language;
}

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: storedLanguage(),
  fallbackLng: "fr",
  interpolation: { escapeValue: false },
});

remember(i18n.language);
i18n.on("languageChanged", remember);

/** The language the interface is shown in. */
export function currentLanguage(): UiLanguage {
  return i18n.language === "en" ? "en" : "fr";
}

export default i18n;
