import { z } from "zod";

export const SIGNUP_EMAIL_LIMIT = 5;
export const SIGNUP_IP_LIMIT = 20;
export const SIGNUP_WINDOW_MS = 60 * 60 * 1000;

export const signUpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .regex(/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/),
  password: z
    .string()
    .min(8)
    .max(128)
    .refine((value) => !/[\u0000-\u001f\u007f]/.test(value)),
});
