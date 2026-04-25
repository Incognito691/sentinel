import { verifyAccessToken } from "../utils/jwt.js";
import { getUserById } from "../services/user.service.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw createHttpError("Authorization token is required", 401);
    }

    const token = authHeader.split(" ")[1];

    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch {
      throw createHttpError("Invalid or expired access token", 401);
    }

    const user = await getUserById(payload.id);

    if (user.tokenVersion !== payload.tv) {
      throw createHttpError("Access token is no longer valid", 401);
    }

    req.user = {
      id: user.id,
      role: user.role,
      email: user.email,
      username: user.username,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
