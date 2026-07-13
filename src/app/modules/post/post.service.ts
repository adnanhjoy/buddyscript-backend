import { uploadToCloudinary } from "../../../config/cloudinary";
import ApiError from "../../../errors/ApiError";
import { Like } from "../engagement/engagement.model";
import { Post } from "./post.model";

const createPostService = async (
  payload: { content: string; visibility?: "public" | "private"; author: string },
  file?: Express.Multer.File,
) => {
  let imageUrl = "";
  if (file) {
    imageUrl = (await uploadToCloudinary(file, { folder: "posts" })) as string;
  }

  const post = await Post.create({
    content: payload.content,
    image: imageUrl,
    visibility: payload.visibility || "public",
    author: payload.author,
  });

  const created = await Post.findById(post._id).populate("author", "firstName lastName email avatar");
  return { ...created?.toObject(), isLiked: false };
};

const getAllPostsService = async (query: any, userId: string) => {
  const { page = 1, limit = 10 } = query;

  const filter: any = {
    $or: [{ visibility: "public" }, { author: userId }],
  };

  const skip = (Number(page) - 1) * Number(limit);

  const posts = await Post.find(filter)
    .populate("author", "firstName lastName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await Post.countDocuments(filter);

  const postIds = posts.map((p: any) => p._id);
  const likedPosts = await Like.find({
    user: userId,
    targetType: "post",
    targetId: { $in: postIds },
  }).select("targetId").lean();
  const likedPostIds = new Set(likedPosts.map((l: any) => l.targetId.toString()));

  const postsWithIsLiked = posts.map((post: any) => ({
    ...post,
    isLiked: likedPostIds.has(post._id.toString()),
  }));

  return {
    posts: postsWithIsLiked,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const getSinglePostService = async (postId: string, userId: string) => {
  const post = await Post.findById(postId)
    .populate("author", "firstName lastName email avatar")
    .lean();

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  if (post.visibility === "private" && post.author._id.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to view this post");
  }

  const liked = await Like.findOne({
    user: userId,
    targetType: "post",
    targetId: postId,
  }).lean();

  return { ...post, isLiked: !!liked };
};

const updatePostService = async (
  postId: string,
  userId: string,
  payload: { content?: string; visibility?: string },
  file?: Express.Multer.File,
) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  if (post.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to update this post");
  }

  if (payload.content !== undefined) {
    post.content = payload.content;
  }
  if (payload.visibility !== undefined) {
    post.visibility = payload.visibility as "public" | "private";
  }
  if (file) {
    const imageUrl = (await uploadToCloudinary(file, {
      folder: "posts",
    })) as string;
    post.image = imageUrl;
  }

  await post.save();
  const updated = await post.populate("author", "firstName lastName email avatar");

  const liked = await Like.findOne({
    user: userId,
    targetType: "post",
    targetId: postId,
  }).lean();

  return { ...updated.toObject(), isLiked: !!liked };
};

const deletePostService = async (
  postId: string,
  userId: string,
  userRole: string,
) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  if (post.author.toString() !== userId && userRole === "user") {
    throw new ApiError(403, "You are not authorized to delete this post");
  }

  await Post.findByIdAndDelete(postId);

  return { message: "Post deleted successfully" };
};

export const postService = {
  createPostService,
  getAllPostsService,
  getSinglePostService,
  updatePostService,
  deletePostService,
};
