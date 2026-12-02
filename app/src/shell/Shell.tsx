import { SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink, Outlet } from "react-router";
import { destinations } from "./navigation";
import styles from "./Shell.module.css";

function linkClass(base: string | undefined) {
  return ({ isActive }: { isActive: boolean }) =>
    isActive ? `${base} ${styles.active}` : `${base}`;
}

/**
 * The frame around a screen: the sidebar from 900 px, the bottom bar under
 * 900 px. A full-screen step on the phone asks for no bottom bar.
 */
export function Shell({ bottomBar = true }: { bottomBar?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className={styles.shell}>
      <nav className={styles.sidebar} aria-label={t("nav.label")} data-testid="sidebar">
        <span className={styles.brand}>Speakeasy</span>
        {destinations.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={linkClass(styles.sideLink)}>
            <Icon size={20} aria-hidden />
            {t(label)}
          </NavLink>
        ))}
        <NavLink to="/settings" className={linkClass(`${styles.sideLink} ${styles.last}`)}>
          <SlidersHorizontal size={20} aria-hidden />
          {t("nav.settings")}
        </NavLink>
      </nav>
      <main className={styles.main}>
        <Outlet />
      </main>
      {bottomBar && (
        <nav className={styles.bottomBar} aria-label={t("nav.label")} data-testid="bottom-bar">
          {destinations.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={linkClass(styles.tab)}>
              <Icon size={22} aria-hidden />
              {t(label)}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
