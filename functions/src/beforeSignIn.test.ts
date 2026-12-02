import { HttpsError, type AuthBlockingEvent } from "firebase-functions/identity";
import { afterEach, describe, expect, it, vi } from "vitest";
import { region } from "../../shared/region";
import { refusedEmail } from "../../shared/signInRefusal";
import { beforeSignIn, checkSignIn } from "./beforeSignIn";

/** A sign-in with Google and a verified email, unless said otherwise. */
function signInOf(email: string, { provider = "google.com", verified = true } = {}): AuthBlockingEvent {
  return {
    data: { email, emailVerified: verified },
    additionalUserInfo: { providerId: provider },
  } as AuthBlockingEvent;
}

function refusalOf(event: AuthBlockingEvent): HttpsError {
  try {
    checkSignIn(event);
  } catch (error) {
    if (error instanceof HttpsError) return error;
    throw error;
  }
  throw new Error(`${event.data?.email} was not refused`);
}

describe("beforeSignIn", () => {
  it("is deployed in the shared region", () => {
    expect(beforeSignIn.__endpoint.region).toEqual([region]);
  });
});

describe("checkSignIn", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("gives the allowed claim to an email on the allowlist", () => {
    vi.stubEnv("ALLOWED_EMAILS", "owner@example.com");
    expect(checkSignIn(signInOf("owner@example.com"))).toEqual({
      sessionClaims: { allowed: true },
    });
  });

  it("refuses any other email, and the refusal carries that email", () => {
    vi.stubEnv("ALLOWED_EMAILS", "owner@example.com");
    const refusal = refusalOf(signInOf("stranger@example.com"));
    expect(refusal.code).toBe("permission-denied");
    expect(refusedEmail(refusal.message)).toBe("stranger@example.com");
  });

  it("takes the allowlist from the ALLOWED_EMAILS parameter", () => {
    vi.stubEnv("ALLOWED_EMAILS", "first@example.com, Second@Example.com");
    expect(checkSignIn(signInOf("second@example.com"))).toEqual({
      sessionClaims: { allowed: true },
    });
    expect(refusalOf(signInOf("owner@example.com")).code).toBe("permission-denied");
  });

  it("refuses the allowed email signed in with another provider than Google", () => {
    vi.stubEnv("ALLOWED_EMAILS", "owner@example.com");
    const refusal = refusalOf(signInOf("owner@example.com", { provider: "password" }));
    expect(refusal.code).toBe("permission-denied");
  });

  it("refuses the allowed email when it isn't verified", () => {
    vi.stubEnv("ALLOWED_EMAILS", "owner@example.com");
    const refusal = refusalOf(signInOf("owner@example.com", { verified: false }));
    expect(refusal.code).toBe("permission-denied");
  });

  it("refuses everyone when the allowlist is empty", () => {
    vi.stubEnv("ALLOWED_EMAILS", "");
    expect(refusalOf(signInOf("owner@example.com")).code).toBe("permission-denied");
  });
});
