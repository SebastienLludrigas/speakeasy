import type { ReactNode } from "react";
import styles from "./Settings.module.css";

type Props<Value> = {
  /** The name of the setting, read out with each option. */
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** One choice among a few, shown as a row of segments. */
export function Choice<Value extends string | number>(props: Props<Value>): ReactNode {
  const { label, options, value, onChange } = props;
  return (
    <div role="radiogroup" aria-label={label} className={styles.segments}>
      {options.map((option) => (
        <label key={option.value} className={styles.segment}>
          <input
            type="radio"
            name={label}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
