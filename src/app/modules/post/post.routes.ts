import express from "express";
import { postController } from "./post.controller";
import { authenticate, authorize } from "../../middleware/authenticate";
import validateRequest from "../../middleware/validateRequest";
import { postValidation } from "./post.validation";
import upload from "../../middleware/multer";

const router = express.Router();
router.use(authenticate);
router.post(
  "/",
  authorize("user"),
//   validateRequest(postValidation.createPostSchema),
  upload.single("image"),
  postController.createPostController,
);

export const postRoutes = router;
