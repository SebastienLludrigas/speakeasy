/** Who is signed in, with their settings, for the whole app. */
import { getRedirectResult, onAuthStateChanged, signOut, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Settings } from "../../../shared/records";
import { refusedEmail } from "../../../shared/signInRefusal";
import { saveSettings, watchSettings } from "../data/settings";
import { auth } from "../firebase";
import i18n, { currentLanguage } from "../i18n";

/** Why the last sign-in didn't go through: a refused email, or another failure. */
export type SignInFailure = { refusedEmail: string | null };

export type Session =
  | { status: "loading" }
  | { status: "signedOut"; failure: SignInFailure | null }
  | { status: "signedIn"; user: User; settings: Settings };

const SessionContext = createContext<Session>({ status: "loading" });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [failure, setFailure] = useState<SignInFailure | null>(null);

  useEffect(() => {
    getRedirectResult(auth).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "";
      setFailure({ refusedEmail: refusedEmail(message) });
    });
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    const stop = watchSettings(user.uid, currentLanguage(), setSettings, () => {
      setFailure({ refusedEmail: null });
      void signOut(auth);
    });
    return () => {
      stop();
      setSettings(null);
    };
  }, [user]);

  const uiLanguage = settings?.uiLanguage;
  useEffect(() => {
    if (uiLanguage) void i18n.changeLanguage(uiLanguage);
  }, [uiLanguage]);

  return <SessionContext value={sessionOf(user, settings, failure)}>{children}</SessionContext>;
}

function sessionOf(
  user: User | null | undefined,
  settings: Settings | null,
  failure: SignInFailure | null,
): Session {
  if (user === null) return { status: "signedOut", failure };
  if (!user || !settings) return { status: "loading" };
  return { status: "signedIn", user, settings };
}

export function useSession(): Session {
  return useContext(SessionContext);
}

type SignedIn = {
  user: User;
  settings: Settings;
  save: (changes: Partial<Settings>) => Promise<void>;
};

/** The signed-in user and their settings, on the screens behind the guard. */
export function useSignedIn(): SignedIn {
  const session = useSession();
  if (session.status !== "signedIn") throw new Error("This screen needs a signed-in user");
  const { user, settings } = session;
  return { user, settings, save: (changes) => saveSettings(user.uid, changes) };
}
