import { Request, Response } from "express";
import { catchAsync } from "../../../utils/catchAsync";
import { sendResponse } from "../../../utils/sendResponse";
import { postService } from "./post.service";
import httpStatus from "http-status";

const createPost = catchAsync(async (req: any, res: Response) => {
  const payload = {
    content: req.body.content,
    visibility: req.body.visibility as "public" | "private" | undefined,
    author: req.user!.userId,
  };
  const result = await postService.createPostService(payload, req.file);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Post created successfully",
    data: result,
  });
});

const getAllPosts = catchAsync(async (req: any, res: Response) => {
  const query = {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const result = await postService.getAllPostsService(query, req.user!.userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Posts retrieved successfully",
    data: result.posts,
    meta: {
      total: result.pagination.total,
      currentPage: result.pagination.page,
      limit: result.pagination.limit,
      totalPage: result.pagination.totalPages,
    },
  });
});

const getSinglePost = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const result = await postService.getSinglePostService(postId, req.user!.userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Post retrieved successfully",
    data: result,
  });
});

const updatePost = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const result = await postService.updatePostService(
    postId,
    req.user!.userId,
    { content: req.body.content, visibility: req.body.visibility },
    req.file,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Post updated successfully",
    data: result,
  });
});

const deletePost = catchAsync(async (req: any, res: Response) => {
  const { postId } = req.params;
  const result = await postService.deletePostService(
    postId,
    req.user!.userId,
    req.user!.role,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.message,
    data: null,
  });
});

export const postController = {
  createPost,
  getAllPosts,
  getSinglePost,
  updatePost,
  deletePost,
};
