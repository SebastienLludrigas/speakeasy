import { signOut } from "firebase/auth";
import { ChevronLeft, User } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  difficulties,
  scenarioFamilies,
  settingsSchema,
  uiLanguages,
} from "../../../../shared/records";
import { auth } from "../../firebase";
import { RoundLink } from "../../shell/RoundLink";
import { useSignedIn } from "../../shell/session";
import { Choice } from "./Choice";
import styles from "./Settings.module.css";

const quickLengths = [10, 15, 20, 30];

function Card({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className={styles.card}>
      <div>
        <h2 className={styles.cardTitle}>{title}</h2>
        <p className={styles.hint}>{hint}</p>
      </div>
      {children}
    </section>
  );
}

/** The four choices, the account and the sign-out button. */
export function Settings() {
  const { t } = useTranslation();
  const { user, settings, save } = useSignedIn();
  const [typedLength, setTypedLength] = useState(
    quickLengths.includes(settings.sessionMinutes) ? "" : String(settings.sessionMinutes),
  );

  function typeLength(typed: string): void {
    setTypedLength(typed);
    const minutes = settingsSchema.shape.sessionMinutes.safeParse(Number(typed));
    if (typed !== "" && minutes.success) void save({ sessionMinutes: minutes.data });
  }

  function pickLength(sessionMinutes: number): void {
    setTypedLength("");
    void save({ sessionMinutes });
  }

  return (
    <div className="page">
      <header className={styles.header}>
        <RoundLink to="/" label={t("nav.back")} icon={ChevronLeft} phoneOnly />
        <h1>{t("settings.title")}</h1>
      </header>
      <div className={styles.cards}>
        <Card title={t("settings.language")} hint={t("settings.languageHint")}>
          <Choice
            label={t("settings.language")}
            options={uiLanguages.map((value) => ({ value, label: t(`languages.${value}`) }))}
            value={settings.uiLanguage}
            onChange={(uiLanguage) => void save({ uiLanguage })}
          />
        </Card>
        <Card title={t("settings.sessionLength")} hint={t("settings.sessionLengthHint")}>
          <Choice
            label={t("settings.sessionLength")}
            options={quickLengths.map((value) => ({
              value,
              label: t("settings.minutes", { count: value }),
            }))}
            value={settings.sessionMinutes}
            onChange={pickLength}
          />
          <label className={styles.customLength}>
            {t("settings.customLength")}
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={60}
              placeholder="25"
              value={typedLength}
              onChange={(event) => typeLength(event.target.value)}
            />
            <span>{t("settings.minutesUnit")}</span>
          </label>
        </Card>
        <Card title={t("settings.family")} hint={t("settings.familyHint")}>
          <Choice
            label={t("settings.family")}
            options={scenarioFamilies.map((value) => ({
              value,
              label: t(`settings.families.${value}`),
            }))}
            value={settings.priorityFamily}
            onChange={(priorityFamily) => void save({ priorityFamily })}
          />
        </Card>
        <Card title={t("settings.difficulty")} hint={t("settings.difficultyHint")}>
          <Choice
            label={t("settings.difficulty")}
            options={difficulties.map((value) => ({
              value,
              label: t(`settings.difficulties.${value}`),
            }))}
            value={settings.defaultDifficulty}
            onChange={(defaultDifficulty) => void save({ defaultDifficulty })}
          />
        </Card>
        <Card title={t("settings.account")} hint={t("settings.accountHint")}>
          <div className={styles.account}>
            <span className={styles.avatar}>
              <User size={22} aria-hidden />
            </span>
            <span>
              <span className={styles.name}>{user.displayName}</span>
              <span className={styles.email}>{user.email}</span>
            </span>
          </div>
          <button type="button" className={styles.signOut} onClick={() => void signOut(auth)}>
            {t("settings.signOut")}
          </button>
        </Card>
      </div>
    </div>
  );
}
