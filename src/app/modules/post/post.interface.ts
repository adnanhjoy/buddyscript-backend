import { Types } from 'mongoose';

export interface IPost {
  _id?: Types.ObjectId;
  author: Types.ObjectId;
  title: string;
  image: string;
  visibility: 'public' | 'private';
  createdAt: Date;
  updatedAt: Date;
}