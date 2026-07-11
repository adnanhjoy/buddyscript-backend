export interface IUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "user";
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  refreshToken?: string;
  refreshTokenExpiry?: Date;
  lastLogin?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export default IUser;