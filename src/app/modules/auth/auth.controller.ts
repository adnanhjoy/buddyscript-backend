import { Request, Response } from "express";
import { catchAsync } from "../../../utils/catchAsync";
import { sendResponse } from "../../../utils/sendResponse";
import { authService } from "./auth.service";
import httpStatus from "http-status";

const loginUserController = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUserService(req.body, res);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User logged in successfully",
    data: result,
  });
});

const refreshAccessTokenController = catchAsync(
  async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refreshAccessTokenService(
      refreshToken,
      res,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Access token refreshed successfully",
      data: result,
    });
  },
);

const logoutUserController = catchAsync(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.logoutUserService(refreshToken, res);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.message,
    data: null,
  });
});

export const authController = {
  loginUserController,
  refreshAccessTokenController,
  logoutUserController,
};
