import { env } from "../config/env.js";
import {
  registerUser,
  loginUser,
  refreshUserSession,
  panicInvalidateUser,
} from "../services/auth.service.js";

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/v1/auth",
  };
}

function validateRegisterBody(body) {
  const { username, email, password, role } = body;

  if (!username || !email || !password) {
    const error = new Error("Username, email, and password are required");
    error.statusCode = 400;
    throw error;
  }

  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    const error = new Error("Invalid input data");
    error.statusCode = 400;
    throw error;
  }

  if (role && !["journalist", "activist"].includes(role)) {
    const error = new Error("Invalid role");
    error.statusCode = 400;
    throw error;
  }
}

function validateLoginBody(body) {
  const { email, password } = body;

  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  if (typeof email !== "string" || typeof password !== "string") {
    const error = new Error("Invalid input data");
    error.statusCode = 400;
    throw error;
  }
}

export async function registerController(req, res, next) {
  try {
    validateRegisterBody(req.body);

    const { user, accessToken, refreshToken } = await registerUser(req.body);

    res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user,
        accessToken,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function loginController(req, res, next) {
  try {
    validateLoginBody(req.body);

    const { user, accessToken, refreshToken } = await loginUser(req.body);

    res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user,
        accessToken,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function refreshController(req, res, next) {
  try {
    const refreshToken = req.cookies.refreshToken;

    const { user, accessToken } = await refreshUserSession(refreshToken);

    return res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
      data: {
        user,
        accessToken,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function logoutController(_req, res, next) {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return next(error);
  }
}

export async function meController(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      message: "Authenticated user fetched successfully",
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function panicController(req, res, next) {
  try {
    await panicInvalidateUser(req.user.id);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Session cleared",
    });
  } catch (error) {
    return next(error);
  }
}
