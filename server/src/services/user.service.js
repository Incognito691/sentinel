import User from "../models/User.model.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function getUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return {
    id: user._id.toString(),
    role: user.role,
    email: user.email,
    username: user.username,
    tokenVersion: user.tokenVersion,
  };
}

export async function incrementTokenVersion(userId) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { tokenVersion: 1 } },
    { new: true },
  );

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return {
    id: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  };
}
