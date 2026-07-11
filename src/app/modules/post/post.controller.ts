import { Request, Response } from "express";
import { catchAsync } from "../../../utils/catchAsync";
import { sendResponse } from "../../../utils/sendResponse";
import { postService } from "./post.service";
import httpStatus from "http-status";

// create post controller
const createPostController = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await postService.createPostService(payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Post created successfully",
    data: result,
  });
});

export const postController = {
  createPostController,
};
