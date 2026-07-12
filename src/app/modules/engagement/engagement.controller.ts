import { Request, Response } from "express";
import { catchAsync } from "../../../utils/catchAsync";
import { sendResponse } from "../../../utils/sendResponse";
import { engagementService } from "./engagement.service";
import httpStatus from "http-status";

//  Post Like / Unlike

const togglePostLike = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const result = await engagementService.togglePostLike(
    postId,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.isLiked
      ? "Post liked successfully"
      : "Post unliked successfully",
    data: result,
  });
});

const getPostLikers = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  };

  const result = await engagementService.getPostLikers(postId, query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Post likers retrieved successfully",
    data: result.users,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

//  Comments

const createComment = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const result = await engagementService.createComment(
    postId,
    req.body.text,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Comment created successfully",
    data: result,
  });
});

const getPostComments = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const result = await engagementService.getPostComments(
    postId,
    query,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Comments retrieved successfully",
    data: result.comments,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

const updateComment = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const result = await engagementService.updateComment(
    commentId,
    req.body.text,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Comment updated successfully",
    data: result,
  });
});

const deleteComment = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const result = await engagementService.deleteComment(
    commentId,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.message,
    data: null,
  });
});

//  Comment Like / Unlike

const toggleCommentLike = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const result = await engagementService.toggleCommentLike(
    commentId,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.isLiked
      ? "Comment liked successfully"
      : "Comment unliked successfully",
    data: result,
  });
});

const getCommentLikers = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  };

  const result = await engagementService.getCommentLikers(commentId, query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Comment likers retrieved successfully",
    data: result.users,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

//  Replies ─

const createReply = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const result = await engagementService.createReply(
    commentId,
    req.body.text,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Reply created successfully",
    data: result,
  });
});

const getCommentReplies = catchAsync(async (req: any, res: Response) => {
  const { commentId } = req.params;
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const result = await engagementService.getCommentReplies(
    commentId,
    query,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Replies retrieved successfully",
    data: result.replies,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

const updateReply = catchAsync(async (req: any, res: Response) => {
  const { replyId } = req.params;
  const result = await engagementService.updateReply(
    replyId,
    req.body.text,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reply updated successfully",
    data: result,
  });
});

const deleteReply = catchAsync(async (req: any, res: Response) => {
  const { replyId } = req.params;
  const result = await engagementService.deleteReply(replyId, req.user!.userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.message,
    data: null,
  });
});

//  Reply Like / Unlike ─

const toggleReplyLike = catchAsync(async (req: any, res: Response) => {
  const { replyId } = req.params;
  const result = await engagementService.toggleReplyLike(
    replyId,
    req.user!.userId,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.isLiked
      ? "Reply liked successfully"
      : "Reply unliked successfully",
    data: result,
  });
});

const getReplyLikers = catchAsync(async (req: any, res: Response) => {
  const { replyId } = req.params;
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  };

  const result = await engagementService.getReplyLikers(replyId, query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reply likers retrieved successfully",
    data: result.users,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

export const engagementController = {
  togglePostLike,
  getPostLikers,
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
  toggleCommentLike,
  getCommentLikers,
  createReply,
  getCommentReplies,
  updateReply,
  deleteReply,
  toggleReplyLike,
  getReplyLikers,
};
