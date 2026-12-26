import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Name is too long."),
  email: z.string().trim().max(254).pipe(z.email()).transform((value) => value.toLowerCase()),
  password: z.string().min(12, "Use at least 12 characters.").max(128, "Password is too long."),
});

export const loginSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()).transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Enter your password.").max(128, "Password is too long."),
  rememberMe: z.boolean().optional().default(false),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
