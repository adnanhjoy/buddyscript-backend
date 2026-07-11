import { z } from "zod";

// Create post validation schema
const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(5, "Title must be at least 5 characters").trim(),
    author: z.string().nonempty("Author is required"),
    image: z.string().url("Invalid image URL").trim(),
    visibility: z.enum(["public", "private"]).default("public"),
  }),
});

export const postValidation = {
  createPostSchema,
};
