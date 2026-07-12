import express from "express";
import { engagementController } from "./engagement.controller";
import { authenticate } from "../../middleware/authenticate";
import validateRequest from "../../middleware/validateRequest";
import { engagementValidation } from "./engagement.validation";

const router = express.Router();

router.use(authenticate);

// Post Likes

router.post(
  "/posts/:postId/like",
  validateRequest(engagementValidation.postIdParamSchema),
  engagementController.togglePostLike,
);

router.get(
  "/posts/:postId/likes",
  validateRequest(engagementValidation.postIdParamSchema),
  engagementController.getPostLikers,
);

// Post Comments

router.post(
  "/posts/:postId/comments",
  validateRequest(engagementValidation.createCommentSchema),
  engagementController.createComment,
);

router.get(
  "/posts/:postId/comments",
  validateRequest(engagementValidation.postIdParamSchema),
  engagementController.getPostComments,
);

// Comment CRUD

router.put(
  "/comments/:commentId",
  validateRequest(engagementValidation.updateCommentSchema),
  engagementController.updateComment,
);

router.delete(
  "/comments/:commentId",
  validateRequest(engagementValidation.commentIdParamSchema),
  engagementController.deleteComment,
);

// Comment Likes

router.post(
  "/comments/:commentId/like",
  validateRequest(engagementValidation.commentIdParamSchema),
  engagementController.toggleCommentLike,
);

router.get(
  "/comments/:commentId/likes",
  validateRequest(engagementValidation.commentIdParamSchema),
  engagementController.getCommentLikers,
);

// Comment Replies

router.post(
  "/comments/:commentId/replies",
  validateRequest(engagementValidation.createReplySchema),
  engagementController.createReply,
);

router.get(
  "/comments/:commentId/replies",
  validateRequest(engagementValidation.commentIdParamSchema),
  engagementController.getCommentReplies,
);

// Reply CRUD

router.put(
  "/replies/:replyId",
  validateRequest(engagementValidation.updateReplySchema),
  engagementController.updateReply,
);

router.delete(
  "/replies/:replyId",
  validateRequest(engagementValidation.replyIdParamSchema),
  engagementController.deleteReply,
);

// Reply Likes

router.post(
  "/replies/:replyId/like",
  validateRequest(engagementValidation.replyIdParamSchema),
  engagementController.toggleReplyLike,
);

router.get(
  "/replies/:replyId/likes",
  validateRequest(engagementValidation.replyIdParamSchema),
  engagementController.getReplyLikers,
);

export const engagementRoutes = router;
