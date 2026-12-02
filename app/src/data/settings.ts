/** Reads and writes of the settings, the `users/{uid}` document. */
import { doc, onSnapshot, setDoc, updateDoc, type Unsubscribe } from "firebase/firestore";
import {
  defaultSettings,
  settingsSchema,
  type Settings,
  type UiLanguage,
} from "../../../shared/records";
import { db } from "../firebase";

/**
 * Calls back with the settings, now and at every change. At the first sign-in
 * the document doesn't exist yet: it is created with the defaults and the
 * language chosen on the sign-in screen. `onRefused` is called when Firestore
 * refuses the read.
 */
export function watchSettings(
  uid: string,
  uiLanguage: UiLanguage,
  onSettings: (settings: Settings) => void,
  onRefused: () => void,
): Unsubscribe {
  const ref = doc(db, "users", uid);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.exists()) {
        onSettings(settingsSchema.parse({ ...defaultSettings, ...snapshot.data() }));
      } else if (!snapshot.metadata.fromCache) {
        void setDoc(ref, { ...defaultSettings, uiLanguage });
      }
    },
    onRefused,
  );
}

/** Changes some of the settings. */
export function saveSettings(uid: string, changes: Partial<Settings>): Promise<void> {
  return updateDoc(doc(db, "users", uid), changes);
}
