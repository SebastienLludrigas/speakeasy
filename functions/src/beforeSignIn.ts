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

/**
 * Gives the `allowed` claim to a verified email of the allowlist signed in
 * with Google, and refuses anything else.
 */
export function checkSignIn(event: AuthBlockingEvent): { sessionClaims: { allowed: true } } {
  const email = event.data?.email ?? "";
  const allowlist = allowedEmails
    .value()
    .split(",")
    .map((allowed) => allowed.trim().toLowerCase());
  const allowed =
    email !== "" &&
    allowlist.includes(email.toLowerCase()) &&
    event.data?.emailVerified === true &&
    event.additionalUserInfo?.providerId === "google.com";
  if (!allowed) throw new HttpsError("permission-denied", refusalMessage(email));
  return { sessionClaims: { allowed: true } };
}

export const beforeSignIn = beforeUserSignedIn({ region }, checkSignIn);
