import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signAccessToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      tv: user.tokenVersion,
    },
    env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    {
      id: user._id,
      tv: user.tokenVersion,
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}
