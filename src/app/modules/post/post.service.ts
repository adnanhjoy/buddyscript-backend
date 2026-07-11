import { IPost } from "./post.interface";
import { Post } from "./post.model";

const createPostService = async (payload: IPost) => {
  const post = await Post.create(payload);
  return post;
};

export const postService = {
  createPostService,
};
