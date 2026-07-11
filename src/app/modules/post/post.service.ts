import { uploadToCloudinary } from "../../../config/cloudinary";
import { IPost } from "./post.interface";
import { Post } from "./post.model";

const createPostService = async (payload: IPost, file: Express.Multer.File) => {
  const imageUrl = (await uploadToCloudinary(file, {
    folder: "posts",
  })) as string;
  const post = await Post.create({ ...payload, image: imageUrl ?? "" });
  return post;
};

export const postService = {
  createPostService,
};
