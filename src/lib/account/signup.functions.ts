import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { licenceSignupSchema } from "./licence-rules";
import { redeemLicenceSignup } from "./signup.server";

export const signUpWithLicence = createServerFn({ method: "POST" })
  .inputValidator((d) => licenceSignupSchema.parse(d))
  .handler(async ({ data }) => {
    let ip: string | null = null;
    try {
      ip = getRequestIP({ xForwardedFor: true }) ?? null;
    } catch {
      ip = null;
    }
    return redeemLicenceSignup(data, ip);
  });
