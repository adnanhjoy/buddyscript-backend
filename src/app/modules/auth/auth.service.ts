import ApiError from "../../../errors/ApiError";
import IUser from "../user/user.interface";
import { User } from "../user/user.model";
import bcrypt from "bcrypt";
import {
  hashToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  ITokenPayload,
} from "../../../utils/tokenGenerate";
import { Response } from "express";
import { config } from "../../../config";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;

// Parse expiry string like "7d", "30d", "24h" to milliseconds
function parseExpiryToMs(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7d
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

// Cookie options
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  maxAge: REFRESH_TOKEN_TTL_MS,
  path: "/",
};

// Helper: generate token pair and store refresh token in DB
const issueTokenPair = async (user: any, res: Response) => {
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

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

  return { accessToken };
};

// ─── Login ───────────────────────────────────────────────────────────
const loginUserService = async (payload: IUser, res: Response) => {
  const { email, password } = payload;

  const user = await User.findOne({ email }).select(
    "+password +loginAttempts +lockUntil +refreshToken +refreshTokenExpiry",
  );

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Check account lock
  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new ApiError(
      423,
      "Account temporarily locked due to multiple failed login attempts",
    );
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    user.loginAttempts += 1;
    if (user.loginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      user.loginAttempts = 0;
    }
    await user.save({ validateModifiedOnly: true });
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is deactivated");
  }

  // Reset failed attempts on successful login
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  user.lastLogin = new Date();

  const tokens = await issueTokenPair(user, res);

  return tokens;
};

// ─── Refresh Token (with rotation) ───────────────────────────────────
const refreshAccessTokenService = async (
  refreshToken: string,
  res: Response,
) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  // 1. Verify the token signature
  let decoded: ITokenPayload;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  // 2. Find user by hashed token
  const hashedToken = hashToken(refreshToken);

  const user = await User.findOne({ refreshToken: hashedToken }).select(
    "+refreshToken +refreshTokenExpiry",
  );

  if (!user) {
    // Token not found in DB — possibly reused after rotation or revoked
    // Revoke all tokens for this user as a security measure
    if (decoded.userId) {
      await User.findByIdAndUpdate(decoded.userId, {
        $unset: { refreshToken: 1, refreshTokenExpiry: 1 },
      });
    }
    throw new ApiError(401, "Refresh token has been revoked. Please login again");
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is deactivated");
  }

  // 3. Check expiry from DB (defense-in-depth, JWT also has exp)
  if (!user.refreshTokenExpiry || user.refreshTokenExpiry < new Date()) {
    throw new ApiError(401, "Refresh token has expired. Please login again");
  }

  // 4. ROTATE: issue new token pair, invalidate old refresh token
  const tokens = await issueTokenPair(user, res);

  return tokens;
};

// ─── Logout ──────────────────────────────────────────────────────────
const logoutUserService = async (refreshToken: string, res: Response) => {
  if (refreshToken) {
    const hashedToken = hashToken(refreshToken);
    await User.findOneAndUpdate(
      { refreshToken: hashedToken },
      { $unset: { refreshToken: 1, refreshTokenExpiry: 1 } },
    );
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  return { message: "Logged out successfully" };
};

export const authService = {
  loginUserService,
  refreshAccessTokenService,
  logoutUserService,
};
