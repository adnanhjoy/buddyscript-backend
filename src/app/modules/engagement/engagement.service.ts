import mongoose from "mongoose";
import ApiError from "../../../errors/ApiError";
import { Post } from "../post/post.model";
import { Comment, Reply, Like } from "./engagement.model";

// Post Like / Unlike

const togglePostLike = async (postId: string, userId: string) => {
  const existingLike = await Like.findOne({
    user: userId,
    targetType: "post",
    targetId: postId,
  });

  if (existingLike) {
    await Like.deleteOne({ _id: existingLike._id });
    const post = await Post.findByIdAndUpdate(
      postId,
      { $inc: { likeCount: -1 } },
      { new: true },
    ).lean();
    return { isLiked: false, totalLikes: post?.likeCount ?? 0 };
  } else {
    await Like.create({
      user: userId,
      targetType: "post",
      targetId: postId,
    });
    const post = await Post.findByIdAndUpdate(
      postId,
      { $inc: { likeCount: 1 } },
      { new: true },
    ).lean();
    if (!post) {
      throw new ApiError(404, "Post not found");
    }
    return { isLiked: true, totalLikes: post.likeCount };
  }
};

//  Post Likers 

const getPostLikers = async (postId: string, query: any) => {
  const { page = 1, limit = 20 } = query;

  const post = await Post.findById(postId).lean();
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = post.likeCount;

  const users = await Like.find({ targetType: "post", targetId: postId })
    .populate("user", "firstName lastName username avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const likers = users.map((like) => like.user);

  return {
    users: likers,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

//  Comments 

const createComment = async (postId: string, text: string, userId: string) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const comment = await Comment.create({
    text,
    author: userId,
    post: postId,
  });

  await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

  return Comment.findById(comment._id)
    .populate("author", "firstName lastName username avatar")
    .lean();
};

const getPostComments = async (postId: string, query: any, userId: string) => {
  const { page = 1, limit = 10 } = query;

  const post = await Post.findById(postId).lean();
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const skip = (Number(page) - 1) * Number(limit);

  const filter = { post: postId };

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .populate("author", "firstName lastName username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Comment.countDocuments(filter),
  ]);

  const commentIds = comments.map((c) => c._id);

  const userCommentLikes = await Like.find({
    targetType: "comment",
    targetId: { $in: commentIds },
    user: userId,
  }).lean();

  const userLikedSet = new Set(
    userCommentLikes.map((l) => l.targetId.toString()),
  );

  const commentsWithLikes = comments.map((comment: any) => ({
    ...comment,
    totalLikes: comment.likeCount,
    isLiked: userLikedSet.has(comment._id.toString()),
  }));

  return {
    comments: commentsWithLikes,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const updateComment = async (
  commentId: string,
  text: string,
  userId: string,
) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to update this comment");
  }

  comment.text = text;
  await comment.save();

  return Comment.findById(comment._id)
    .populate("author", "firstName lastName username avatar")
    .lean();
};

const deleteComment = async (commentId: string, userId: string) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to delete this comment");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const replies = await Reply.find({ comment: commentId })
      .select("_id likeCount")
      .session(session);
    const replyIds = replies.map((r) => r._id);
    const totalReplyLikes = replies.reduce(
      (sum, r) => sum + r.likeCount,
      0,
    );

    await Like.deleteMany({
      targetType: "reply",
      targetId: { $in: replyIds },
    }).session(session);
    await Like.deleteMany({
      targetType: "comment",
      targetId: commentId,
    }).session(session);
    await Reply.deleteMany({ comment: commentId }).session(session);
    await Comment.deleteOne({ _id: commentId }).session(session);

    await Post.findByIdAndUpdate(comment.post, {
      $inc: {
        commentCount: -1,
        likeCount: -(comment.likeCount + totalReplyLikes),
      },
    }).session(session);

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }

  return { message: "Comment deleted successfully" };
};

//  Comment Like / Unlike

const toggleCommentLike = async (commentId: string, userId: string) => {
  const existingLike = await Like.findOne({
    user: userId,
    targetType: "comment",
    targetId: commentId,
  });

  if (existingLike) {
    await Like.deleteOne({ _id: existingLike._id });
    const comment = await Comment.findByIdAndUpdate(
      commentId,
      { $inc: { likeCount: -1 } },
      { new: true },
    ).lean();
    return { isLiked: false, totalLikes: comment?.likeCount ?? 0 };
  } else {
    await Like.create({
      user: userId,
      targetType: "comment",
      targetId: commentId,
    });
    const comment = await Comment.findByIdAndUpdate(
      commentId,
      { $inc: { likeCount: 1 } },
      { new: true },
    ).lean();
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }
    return { isLiked: true, totalLikes: comment.likeCount };
  }
};

//  Comment Likers 

const getCommentLikers = async (commentId: string, query: any) => {
  const { page = 1, limit = 20 } = query;

  const comment = await Comment.findById(commentId).lean();
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = comment.likeCount;

  const users = await Like.find({ targetType: "comment", targetId: commentId })
    .populate("user", "firstName lastName username avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const likers = users.map((like) => like.user);

  return {
    users: likers,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

//  Replies ─

const createReply = async (
  commentId: string,
  text: string,
  userId: string,
) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const reply = await Reply.create({
    text,
    author: userId,
    comment: commentId,
  });

  await Comment.findByIdAndUpdate(commentId, { $inc: { replyCount: 1 } });

  return Reply.findById(reply._id)
    .populate("author", "firstName lastName username avatar")
    .lean();
};

const getCommentReplies = async (
  commentId: string,
  query: any,
  userId: string,
) => {
  const { page = 1, limit = 10 } = query;

  const comment = await Comment.findById(commentId).lean();
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const skip = (Number(page) - 1) * Number(limit);

  const filter = { comment: commentId };

  const [replies, total] = await Promise.all([
    Reply.find(filter)
      .populate("author", "firstName lastName username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Reply.countDocuments(filter),
  ]);

  const replyIds = replies.map((r) => r._id);

  const userReplyLikes = await Like.find({
    targetType: "reply",
    targetId: { $in: replyIds },
    user: userId,
  }).lean();

  const userLikedSet = new Set(
    userReplyLikes.map((l) => l.targetId.toString()),
  );

  const repliesWithLikes = replies.map((reply: any) => ({
    ...reply,
    totalLikes: reply.likeCount,
    isLiked: userLikedSet.has(reply._id.toString()),
  }));

  return {
    replies: repliesWithLikes,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const updateReply = async (
  replyId: string,
  text: string,
  userId: string,
) => {
  const reply = await Reply.findById(replyId);
  if (!reply) {
    throw new ApiError(404, "Reply not found");
  }

  if (reply.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to update this reply");
  }

  reply.text = text;
  await reply.save();

  return Reply.findById(reply._id)
    .populate("author", "firstName lastName username avatar")
    .lean();
};

const deleteReply = async (replyId: string, userId: string) => {
  const reply = await Reply.findById(replyId);
  if (!reply) {
    throw new ApiError(404, "Reply not found");
  }

  if (reply.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to delete this reply");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await Like.deleteMany({
      targetType: "reply",
      targetId: replyId,
    }).session(session);
    await Reply.deleteOne({ _id: replyId }).session(session);

    const parentComment = await Comment.findById(reply.comment)
      .select("post")
      .session(session);
    if (parentComment) {
      await Post.findByIdAndUpdate(parentComment.post, {
        $inc: { likeCount: -reply.likeCount },
      }).session(session);
    }
    await Comment.findByIdAndUpdate(reply.comment, {
      $inc: { replyCount: -1 },
    }).session(session);

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }

  return { message: "Reply deleted successfully" };
};

//  Reply Like / Unlike ─

const toggleReplyLike = async (replyId: string, userId: string) => {
  const existingLike = await Like.findOne({
    user: userId,
    targetType: "reply",
    targetId: replyId,
  });

  if (existingLike) {
    await Like.deleteOne({ _id: existingLike._id });
    const reply = await Reply.findByIdAndUpdate(
      replyId,
      { $inc: { likeCount: -1 } },
      { new: true },
    ).lean();
    return { isLiked: false, totalLikes: reply?.likeCount ?? 0 };
  } else {
    await Like.create({
      user: userId,
      targetType: "reply",
      targetId: replyId,
    });
    const reply = await Reply.findByIdAndUpdate(
      replyId,
      { $inc: { likeCount: 1 } },
      { new: true },
    ).lean();
    if (!reply) {
      throw new ApiError(404, "Reply not found");
    }
    return { isLiked: true, totalLikes: reply.likeCount };
  }
};

//  Reply Likers

const getReplyLikers = async (replyId: string, query: any) => {
  const { page = 1, limit = 20 } = query;

  const reply = await Reply.findById(replyId).lean();
  if (!reply) {
    throw new ApiError(404, "Reply not found");
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = reply.likeCount;

  const users = await Like.find({ targetType: "reply", targetId: replyId })
    .populate("user", "firstName lastName username avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const likers = users.map((like) => like.user);

  return {
    users: likers,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const engagementService = {
  togglePostLike,
  getPostLikers,
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
  toggleCommentLike,
  getCommentLikers,
  createReply,
  getCommentReplies,
  updateReply,
  deleteReply,
  toggleReplyLike,
  getReplyLikers,
};
