import { z } from "zod";

const createCommentSchema = z.object({
  params: z.object({
    postId: z.string().nonempty({ message: "Post ID is required" }),
  }),
  body: z.object({
    text: z
      .string()
      .min(1, "Comment text is required")
      .max(2000, "Comment cannot exceed 2000 characters")
      .trim(),
  }),
});

const updateCommentSchema = z.object({
  params: z.object({
    commentId: z.string().nonempty({ message: "Comment ID is required" }),
  }),
  body: z.object({
    text: z
      .string()
      .min(1, "Comment text cannot be empty")
      .max(2000, "Comment cannot exceed 2000 characters")
      .trim(),
  }),
});

const createReplySchema = z.object({
  params: z.object({
    commentId: z.string().nonempty({ message: "Comment ID is required" }),
  }),
  body: z.object({
    text: z
      .string()
      .min(1, "Reply text is required")
      .max(2000, "Reply cannot exceed 2000 characters")
      .trim(),
  }),
});

const updateReplySchema = z.object({
  params: z.object({
    replyId: z.string().nonempty({ message: "Reply ID is required" }),
  }),
  body: z.object({
    text: z
      .string()
      .min(1, "Reply text cannot be empty")
      .max(2000, "Reply cannot exceed 2000 characters")
      .trim(),
  }),
});

const postIdParamSchema = z.object({
  params: z.object({
    postId: z.string().nonempty({ message: "Post ID is required" }),
  }),
});

const commentIdParamSchema = z.object({
  params: z.object({
    commentId: z.string().nonempty({ message: "Comment ID is required" }),
  }),
});

const replyIdParamSchema = z.object({
  params: z.object({
    replyId: z.string().nonempty({ message: "Reply ID is required" }),
  }),
});

export const engagementValidation = {
  createCommentSchema,
  updateCommentSchema,
  createReplySchema,
  updateReplySchema,
  postIdParamSchema,
  commentIdParamSchema,
  replyIdParamSchema,
};
