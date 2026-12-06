import { useSession } from "@tanstack/react-start/server";
import { SIGNUP_WINDOW_MS } from "./auth-rules";

// This is an abuse-control session, never an account or membership credential.
export async function getSignupAttemptKey(): Promise<string> {
  const password = process.env["SIGNUP_SESSION_SECRET"];
  if (!password || password.length < 64) {
    throw new Error("Sign-up session protection is not configured");
  }

  const session = await useSession({
    password,
    name: "szn-signup",
    maxAge: SIGNUP_WINDOW_MS / 1000,
    sessionHeader: false,
    cookie: { secure: true, httpOnly: true, sameSite: "none", path: "/" },
  });
  if (!session.id) throw new Error("Sign-up session unavailable");

  // Namespace the existing attempt column so old network keys (including
  // those from the other connected app) cannot block these sessions.
  return `signup-session:${session.id}`;
}