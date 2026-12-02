import { HttpsError, type AuthBlockingEvent } from "firebase-functions/identity";
import { afterEach, describe, expect, it, vi } from "vitest";
import { region } from "../../shared/region";
import { refusedEmail } from "../../shared/signInRefusal";
import { beforeSignIn, checkSignIn } from "./beforeSignIn";

function signInOf(email: string): AuthBlockingEvent {
  return { data: { email } } as AuthBlockingEvent;
}

function refusalOf(email: string): HttpsError {
  try {
    checkSignIn(signInOf(email));
  } catch (error) {
    if (error instanceof HttpsError) return error;
    throw error;
  }
  throw new Error(`${email} was not refused`);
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
    const refusal = refusalOf("stranger@example.com");
    expect(refusal.code).toBe("permission-denied");
    expect(refusedEmail(refusal.message)).toBe("stranger@example.com");
  });

  it("takes the allowlist from the ALLOWED_EMAILS parameter", () => {
    vi.stubEnv("ALLOWED_EMAILS", "first@example.com, Second@Example.com");
    expect(checkSignIn(signInOf("second@example.com"))).toEqual({
      sessionClaims: { allowed: true },
    });
    expect(refusalOf("owner@example.com").code).toBe("permission-denied");
  });

  it("refuses everyone when the allowlist is empty", () => {
    vi.stubEnv("ALLOWED_EMAILS", "");
    expect(refusalOf("owner@example.com").code).toBe("permission-denied");
  });
});
