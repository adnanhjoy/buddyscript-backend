import { z } from "zod";

const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format").toLowerCase().trim(),
    password: z.string().min(1, "Password is required"),
  }),
});

const refreshTokenSchema = z.object({
  body: z
    .object({
      refreshToken: z.string().optional(),
    })
    .optional()
    .default({}),
});

export const authValidation = {
  loginSchema,
  refreshTokenSchema,
};
