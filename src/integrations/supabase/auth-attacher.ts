import { createMiddleware } from "@tanstack/react-start";
import { supabase } from "./client";

// Adds the current session token to server-function requests. The server
// validates it again in requireSupabaseAuth before reading private data.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  return next({ headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
});
