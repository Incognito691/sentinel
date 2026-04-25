import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import casesRoutes from "./routes/cases.routes.js";
import certificateRoutes from "./routes/certificate.routes.js";

import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import { apiLimiter } from "./middleware/rateLimit.middleware.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

app.use(
  cors({
    origin: [env.CLIENT_URL],
    credentials: true,
  }),
);

app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "SENTINEL backend is running",
  });
});

app.use("/", healthRoutes);

app.use("/api/v1/auth", apiLimiter, authRoutes);
app.use("/api/v1/cases", apiLimiter, casesRoutes);
app.use("/api/v1/certificates", certificateRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
