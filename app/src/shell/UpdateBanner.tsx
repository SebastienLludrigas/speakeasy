import { useTranslation } from "react-i18next";
import { useRegisterSW } from "virtual:pwa-register/react";
import styles from "./UpdateBanner.module.css";

/**
 * Says that a new version of the app is ready, with a button to load it. The
 * app never reloads by itself, so a session in progress isn't interrupted.
 */
export function UpdateBanner() {
  const { t } = useTranslation();
  const { needRefresh, updateServiceWorker } = useRegisterSW();
  if (!needRefresh[0]) return null;

  return (
    <div role="status" className={styles.banner}>
      {t("update.available")}
      <button type="button" className={styles.reload} onClick={() => void updateServiceWorker()}>
        <span>{t("update.reload")}</span>
      </button>
    </div>
  );
}
