import express from "express";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";
import validateRequest from "../../middleware/validateRequest";

const router = express.Router();

router.post(
  "/login",
  validateRequest(authValidation.loginSchema),
  authController.loginUserController,
);

router.post(
  "/refresh-token",
  validateRequest(authValidation.refreshTokenSchema),
  authController.refreshAccessTokenController,
);

router.post(
  "/logout",
  authController.logoutUserController,
);

export const authRoutes = router;
