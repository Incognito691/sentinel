import bcrypt from "bcryptjs";

import User from "../models/User.model.js";
import { incrementTokenVersion } from "./user.service.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function mapSafeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerUser({ username, email, password, role }) {
  const normalizedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw createHttpError("Email is already in use", 409);
    }

    throw createHttpError("Username is already in use", 409);
  }

  const allowedRole =
    role === "journalist" || role === "activist" ? role : "journalist";

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    role: allowedRole,
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return {
    user: mapSafeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    "+passwordHash",
  );

  if (!user) {
    throw createHttpError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw createHttpError("Invalid email or password", 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return {
    user: mapSafeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function refreshUserSession(refreshToken) {
  if (!refreshToken) {
    throw createHttpError("Refresh token is required", 401);
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw createHttpError("Invalid or expired refresh token", 401);
  }

  const user = await User.findById(payload.id);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  if (user.tokenVersion !== payload.tv) {
    throw createHttpError("Refresh token is no longer valid", 401);
  }

  const accessToken = signAccessToken(user);

  return {
    user: mapSafeUser(user),
    accessToken,
  };
}

export async function panicInvalidateUser(userId) {
  await incrementTokenVersion(userId);
}
