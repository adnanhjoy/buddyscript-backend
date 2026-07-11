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
  upload.single("image"),
  validateRequest(postValidation.createPostSchema),
  postController.createPost,
);

router.get("/", postController.getAllPosts);

router.get("/:postId", postController.getSinglePost);

router.put(
  "/:postId",
  upload.single("image"),
  validateRequest(postValidation.updatePostSchema),
  postController.updatePost,
);

router.delete("/:postId", postController.deletePost);

export const postRoutes = router;
