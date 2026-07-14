import ApiError from "../../../errors/ApiError";
import IUser from "./user.interface";
import { User } from "./user.model";
import bcrypt from "bcrypt";
import {
  hashToken,
  generateAccessToken,
  generateRefreshToken,
  ITokenPayload,
} from "../../../utils/tokenGenerate";
import { Response } from "express";
import { config } from "../../../config";

function parseExpiryToMs(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

const REFRESH_TOKEN_TTL_MS = parseExpiryToMs(config.jwt_refresh_expires || "7d");

// Create user account with tokens
const createUserAccountService = async (payload: IUser, res: Response) => {
  const { email, password } = payload;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, "User already exists with this email");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  payload.password = hashedPassword;

  const user = await User.create(payload);

  const tokenPayload: ITokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  user.refreshToken = hashToken(refreshToken);
  user.refreshTokenExpiry = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  await user.save({ validateModifiedOnly: true });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: REFRESH_TOKEN_TTL_MS,
    path: "/",
  });

  return { accessToken };
};

// Get all users
const getAllUsersService = async (query: any) => {
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortOrder = "desc",
    role,
    search,
    isActive,
  } = query;

  const filter: any = {};

  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive;
  if (search) {
    filter.$or = [
      { email: { $regex: search, $options: "i" } },
      { name: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const users = await User.find(filter)
    .select("-password -refreshToken")
    .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await User.countDocuments(filter);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get single user
const getSingleUserService = async (userId: string) => {
  const user = await User.findById(userId).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

// Update user
const updateUserService = async (
  userId: string,
  payload: Partial<IUser>,
  requestingUserId: string,
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (userId !== requestingUserId) {
    throw new ApiError(403, "You are not authorized to update this user");
  }

  if (payload.role && userId === requestingUserId) {
    throw new ApiError(403, "You cannot change your own role");
  }

  if (payload.email && payload.email !== user.email) {
    const emailExists = await User.findOne({ email: payload.email });
    if (emailExists) {
      throw new ApiError(400, "Email already in use");
    }
  }

  // Update user
  Object.assign(user, payload);
  await user.save({});

  const updatedUser = user.toObject();
  const { password: _, refreshToken: __, ...userResponse } = updatedUser;

  return userResponse;
};

// Soft delete user
const deleteUserService = async (userId: string, requestingUserId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (userId !== requestingUserId) {
    throw new ApiError(403, "You are not authorized to update this user");
  }

  user.isActive = false;
  user.deletedAt = new Date();
  await user.save({});

  return { message: "User deleted successfully" };
};

// Permanent delete
const permanentDeleteUserService = async (
  userId: string,
  requestingUserId: string,
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (userId !== requestingUserId) {
    throw new ApiError(403, "You are not authorized to delete this user");
  }

  await User.findByIdAndDelete(userId);

  return { message: "User permanently deleted" };
};

export const userService = {
  createUserAccountService,
  getAllUsersService,
  getSingleUserService,
  updateUserService,
  deleteUserService,
  permanentDeleteUserService,
};
