import mongoose, { Schema } from "mongoose";
import { IComment, IReply, ILike } from "./engagement.interface";


// comment schema 

const CommentSchema = new Schema<IComment>(
  {
    text: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
      maxlength: [2000, "Comment cannot exceed 2000 characters"],
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    likeCount: {
      type: Number,
      default: 0,
    },
    replyCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true, versionKey: false },
);

CommentSchema.index({ post: 1, createdAt: -1 });


// reply schema 
const ReplySchema = new Schema<IReply>(
  {
    text: {
      type: String,
      required: [true, "Reply text is required"],
      trim: true,
      maxlength: [2000, "Reply cannot exceed 2000 characters"],
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
    },
    likeCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true, versionKey: false },
);

ReplySchema.index({ comment: 1, createdAt: -1 });


// like schema 

const LikeSchema = new Schema<ILike>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    targetType: {
      type: String,
      enum: ["post", "comment", "reply"],
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

LikeSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });
LikeSchema.index({ targetType: 1, targetId: 1 });

export const Comment = mongoose.model<IComment>("Comment", CommentSchema);
export const Reply = mongoose.model<IReply>("Reply", ReplySchema);
export const Like = mongoose.model<ILike>("Like", LikeSchema);
