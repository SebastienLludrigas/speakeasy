import {
  beforeUserSignedIn,
  HttpsError,
  type AuthBlockingEvent,
} from "firebase-functions/identity";
import { defineString } from "firebase-functions/params";
import { region } from "../../shared/region";
import { refusalMessage } from "../../shared/signInRefusal";

/** The emails that may sign in, separated by commas. */
const allowedEmails = defineString("ALLOWED_EMAILS");

/** Gives an allowlisted email the `allowed` claim and refuses any other. */
export function checkSignIn(event: AuthBlockingEvent): { sessionClaims: { allowed: true } } {
  const email = event.data?.email ?? "";
  const allowlist = allowedEmails
    .value()
    .split(",")
    .map((allowed) => allowed.trim().toLowerCase());
  if (email === "" || !allowlist.includes(email.toLowerCase())) {
    throw new HttpsError("permission-denied", refusalMessage(email));
  }
  return { sessionClaims: { allowed: true } };
}

export const beforeSignIn = beforeUserSignedIn({ region }, checkSignIn);
