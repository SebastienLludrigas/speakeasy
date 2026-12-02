/**
 * How a refused sign-in names its email. The browser has no signed-in user to
 * read it from, so the blocking function puts it in its error message.
 */
const marker = "email-not-allowed:";

/** The message the blocking function refuses an email with. */
export function refusalMessage(email: string): string {
  return `${marker}${email}`;
}

/** The refused email found in a sign-in error's message, if it is a refusal. */
export function refusedEmail(errorMessage: string): string | null {
  const match = errorMessage.match(new RegExp(`${marker}([^\\s"\\\\]+)`));
  return match?.[1] ?? null;
}
