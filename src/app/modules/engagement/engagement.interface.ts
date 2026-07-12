import { Types } from "mongoose";

export interface IComment {
  _id?: Types.ObjectId;
  text: string;
  author: Types.ObjectId;
  post: Types.ObjectId;
  likeCount: number;
  replyCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReply {
  _id?: Types.ObjectId;
  text: string;
  author: Types.ObjectId;
  comment: Types.ObjectId;
  likeCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type LikeTargetType = "post" | "comment" | "reply";

export interface ILike {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  targetType: LikeTargetType;
  targetId: Types.ObjectId;
  createdAt: Date;
}
