import { Types } from "mongoose";

export interface IPost {
  _id?: Types.ObjectId;
  content: string;
  image?: string;
  author: Types.ObjectId;
  visibility: "public" | "private";
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
}
