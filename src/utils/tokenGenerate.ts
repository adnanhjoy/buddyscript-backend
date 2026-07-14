import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { config } from "../config";
import crypto from "crypto";

export interface ITokenPayload {
  userId: string;
  email: string;
  role: string;
}

// SHA-256 hash token for DB storage
export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Generate Access Token (short-lived)
export const generateAccessToken = (payload: ITokenPayload): string => {
  const secret = config.jwt_access_secret as Secret;
  if (!secret) throw new Error("Access token secret not found");

  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: (config.jwt_access_expires || "15m") as any,
  };

  return jwt.sign(payload, secret, options);
};

// Generate Refresh Token (long-lived)
export const generateRefreshToken = (payload: ITokenPayload): string => {
  const secret = config.jwt_refresh_secret as Secret;
  if (!secret) throw new Error("Refresh token secret not found");

  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: (config.jwt_refresh_expires || "7d") as any,
  };

  return jwt.sign(payload, secret, options);
};

// Verify tokens
export const verifyAccessToken = (token: string): ITokenPayload => {
  return jwt.verify(token, config.jwt_access_secret!) as ITokenPayload;
};

export const verifyRefreshToken = (token: string): ITokenPayload => {
  return jwt.verify(token, config.jwt_refresh_secret!) as ITokenPayload;
};
