import express from "express";
import { postController } from "./post.controller";
import { authorize } from "../../middleware/authenticate";
import validateRequest from "../../middleware/validateRequest";
import { postValidation } from "./post.validation";

const router = express.Router();

router.post(
  "/",
  authorize("user"),
  validateRequest(postValidation.createPostSchema),
  postController.createPostController,
);

export const postRoutes = router;
