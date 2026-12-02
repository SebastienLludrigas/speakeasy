import { GoogleAuthProvider, signInWithRedirect } from "firebase/auth";
import { Activity, CircleAlert, ListChecks, Mic, User } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { Navigate } from "react-router";
import { uiLanguages } from "../../../../shared/records";
import { auth } from "../../firebase";
import { currentLanguage } from "../../i18n";
import { useSession, type SignInFailure } from "../../shell/session";
import styles from "./SignIn.module.css";

const features = [
  { icon: Mic, text: "signin.featureConversations" },
  { icon: ListChecks, text: "signin.featureDrills" },
  { icon: Activity, text: "signin.featureSounds" },
] as const;

/** Starts Google's sign-in, always asking which account: a refused one must not be taken again. */
function continueWithGoogle(): void {
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });
  void signInWithRedirect(auth, google);
}

/** The heights of the bars drawn on the laptop's dark panel. */
const bars = [14, 25, 36, 50, 30, 42, 56, 33, 44, 22, 36, 47, 28, 39, 19, 30, 16];

function Refusal({ failure }: { failure: SignInFailure }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={styles.alert}>
      <CircleAlert size={18} aria-hidden />
      <span>
        {failure.refusedEmail ? (
          <Trans
            i18nKey="signin.refused"
            values={{ email: failure.refusedEmail }}
            components={{ b: <b /> }}
          />
        ) : (
          t("signin.failed")
        )}
      </span>
    </div>
  );
}

function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  return (
    <div className={styles.languages} role="group" aria-label={t("signin.language")}>
      {uiLanguages.map((language) => (
        <button
          key={language}
          type="button"
          aria-pressed={language === currentLanguage()}
          onClick={() => void i18n.changeLanguage(language)}
        >
          {t(`languages.${language}`)}
        </button>
      ))}
    </div>
  );
}

/** Sign-in with Google, its language switch, and the refusal of another account. */
export function SignIn() {
  const { t } = useTranslation();
  const session = useSession();
  if (session.status === "loading") return null;
  if (session.status === "signedIn") return <Navigate to="/" replace />;

  return (
    <div className={styles.screen}>
      <section className={styles.panel}>
        <span className={styles.panelName}>Speakeasy</span>
        <div className={styles.panelMiddle}>
          <p className={styles.panelTagline}>{t("signin.tagline")}</p>
          <div className={styles.bars} aria-hidden>
            {bars.map((height, index) => (
              <span key={index} style={{ height }} />
            ))}
          </div>
        </div>
        <p className={styles.panelSummary}>{t("signin.summary")}</p>
      </section>

      <main className={styles.main}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <span className={styles.mark}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
                <path d="M3 12h3l3-8 4 16 3-8h5" />
              </svg>
            </span>
            <h1>Speakeasy</h1>
            <p className={styles.tagline}>{t("signin.tagline")}</p>
          </div>
          <div className={styles.welcome}>
            <h1>{t("signin.welcome")}</h1>
            <p>{t("signin.welcomeHint")}</p>
          </div>
          <ul className={styles.features}>
            {features.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className={styles.featureIcon}>
                  <Icon size={18} aria-hidden />
                </span>
                {t(text)}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.bottom}>
          {session.failure && <Refusal failure={session.failure} />}
          <button
            type="button"
            className={styles.google}
            onClick={continueWithGoogle}
          >
            <User size={20} aria-hidden />
            {t("signin.continue")}
          </button>
          <p className={styles.restricted}>{t("signin.restricted")}</p>
          <LanguageSwitch />
        </div>
      </main>
    </div>
  );
}
