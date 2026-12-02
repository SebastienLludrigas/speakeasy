import { ChevronLeft, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RoundLink } from "./RoundLink";
import styles from "./Placeholder.module.css";

type Props = {
  /** The translation key of the screen's title. */
  title: string;
  /** A back button: on the phone only, or on both layouts for a screen with no navigation. */
  back?: "phone" | "always";
  /** The Settings button that Home shows on the phone. */
  settings?: boolean;
};

/** An empty screen, until its phase builds it. */
export function Placeholder({ title, back, settings = false }: Props) {
  const { t } = useTranslation();
  return (
    <div className="page">
      <header className={styles.header}>
        {back && (
          <RoundLink to="/" label={t("nav.back")} icon={ChevronLeft} phoneOnly={back === "phone"} />
        )}
        <h1>{t(title)}</h1>
        {settings && (
          <span className={styles.end}>
            <RoundLink to="/settings" label={t("nav.settings")} icon={SlidersHorizontal} phoneOnly />
          </span>
        )}
      </header>
      <p className={styles.soon}>{t("screens.soon")}</p>
    </div>
  );
}
