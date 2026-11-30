import { z } from "zod";

// Compatibility with both key generations in the existing shared database.
export const LICENCE_KEY_PATTERN = /^SZN(?:[A-Z0-9]{6}|[A-Z0-9]{16})$/;
export const SIGNUP_ATTEMPT_LIMIT = 10;
export const SIGNUP_WINDOW_MS = 15 * 60 * 1000;

export const licenceSignupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  licenseKey: z.string().trim().toUpperCase().regex(LICENCE_KEY_PATTERN),
  password: z.string().min(8).max(200),
});

export type RedeemableLicence = {
  email: string | null;
  status: string;
  claimed_at: string | null;
};

export function licenceRedemptionError(
  licence: RedeemableLicence | null,
  email: string,
): string | null {
  if (!licence || licence.status !== "active") return "This licence key doesn't exist.";
  if (licence.claimed_at) return "This licence key has already been used.";
  if (licence.email && licence.email.toLowerCase() !== email.trim().toLowerCase()) {
    return "This key was issued to a different email address.";
  }
  return null;
}

export function signupIsRateLimited(failedAttempts: number): boolean {
  return failedAttempts >= SIGNUP_ATTEMPT_LIMIT;
}