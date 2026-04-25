import http from "http";
import mongoose from "mongoose";

import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { supabase, supabaseBucket } from "./config/supabase.js";

let server;

async function verifySupabaseConnection() {
  const { data, error } = await supabase.storage.getBucket(supabaseBucket);

  if (error || !data) {
    throw new Error(
      `Supabase connection failed for bucket "${supabaseBucket}": ${error?.message || "Bucket not found"}`,
    );
  }

  console.log(`Supabase connected successfully (bucket: ${supabaseBucket})`);
}

async function startServer() {
  try {
    await connectDB();
    await verifySupabaseConnection();

    server = http.createServer(app);

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${env.PORT} is already in use.`);
      } else {
        console.error("Server error:", error);
      }

      process.exit(1);
    });

    server.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error(
      "Server startup failed:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) return reject(error);
          resolve();
        });
      });

      console.log("HTTP server closed.");
    }

    await mongoose.connection.close();
    console.log("MongoDB connection closed.");

    process.exit(0);
  } catch (error) {
    console.error("Graceful shutdown failed:", error);
    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

startServer();
