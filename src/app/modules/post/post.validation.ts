import { z } from "zod";

const createPostSchema = z.object({
  body: z.object({
    content: z
      .string()
      .min(1, "Post content is required")
      .max(5000, "Post content cannot exceed 5000 characters")
      .trim(),
    visibility: z.enum(["public", "private"]).default("public").optional(),
  }),
});

const updatePostSchema = z.object({
  body: z
    .object({
      content: z
        .string()
        .min(1, "Post content cannot be empty")
        .max(5000, "Post content cannot exceed 5000 characters")
        .trim()
        .optional(),
      visibility: z.enum(["public", "private"]).optional(),
    })
    .refine((data) => data.content !== undefined || data.visibility !== undefined, {
      message: "At least one field (content or visibility) must be provided",
    }),
});

export const postValidation = {
  createPostSchema,
  updatePostSchema,
};
