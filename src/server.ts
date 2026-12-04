
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { generalRateLimiter } from "./middleware/rateLimiter.js";

import authRoutes from "./routes/auth.routes.js";
import authorizationRoutes from "./routes/authorization.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFound.js";
import { env } from "./config/env.js";

const app = express();

// Trust the Cloud Run proxy only when running on Cloud Run.
if (process.env.K_SERVICE) {
  app.set("trust proxy", 1);
}

const PORT = env.PORT;

const allowedOrigins = env.CORS_ORIGINS
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header, such as
      // mobile apps and server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
  })
);

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "HAPPITA Backend is running",
    service: "happita-backend",
    timestamp: new Date().toISOString(),
  });
});

// API routes
// Rate limit all versioned API endpoints
app.use("/api/v1", generalRateLimiter);

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/authorization", authorizationRoutes);
// Centralized error handling (must be registered after routes)
// Handle unknown routes
app.use(notFoundHandler);

// Centralized error handling (must be last)
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`HAPPITA Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
function shutdown(signal: string): void {
  console.log(`${signal} received. Shutting down gracefully...`);

  server.close((error) => {
    if (error) {
      console.error("Error during server shutdown:", error);
      process.exitCode = 1;
      return;
    }

    console.log("HAPPITA Backend shut down successfully.");
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
