import { describe, expect, it } from "vitest";
import { refusalMessage, refusedEmail } from "./signInRefusal";

describe("refusedEmail", () => {
  it("finds the email in a refusal message", () => {
    expect(refusedEmail(refusalMessage("stranger@example.com"))).toBe("stranger@example.com");
  });

  it("finds it inside the error Firebase Authentication wraps around it", () => {
    const wrapped = `Firebase: HTTP Cloud Function returned an error: {"error":{"message":"${refusalMessage("a.b+c@example.co.uk")}","status":"PERMISSION_DENIED"}} (auth/internal-error).`;
    expect(refusedEmail(wrapped)).toBe("a.b+c@example.co.uk");
  });

  it("finds nothing in another error", () => {
    expect(refusedEmail("Firebase: Error (auth/network-request-failed).")).toBeNull();
  });
});
