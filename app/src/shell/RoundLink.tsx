import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import styles from "./RoundLink.module.css";

type Props = { to: string; label: string; icon: LucideIcon; phoneOnly?: boolean };

/** A round icon link, such as the back button of a full-screen step. */
export function RoundLink({ to, label, icon: Icon, phoneOnly = false }: Props) {
  const className = phoneOnly ? `${styles.round} ${styles.phoneOnly}` : styles.round;
  return (
    <Link to={to} aria-label={label} className={className}>
      <Icon size={20} aria-hidden />
    </Link>
  );
}
