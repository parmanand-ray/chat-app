import "./config/env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import connectDB, { isDbConnected } from "./config/db.js";
import { corsOrigin } from "./config/cors.js";
import { isCloudinaryConfigured } from "./config/cloudinary.js";
import { isProduction } from "./config/generateToken.js";
import { MAX_IMAGE_MB } from "./middlewares/multer.js";
import authRouter from "./routes/auth.Router.js";
import userRouter from "./routes/user.Routes.js";
import adminRouter from "./routes/admin.Routes.js";
import messageRouter from "./routes/message.Router.js";
import { app, server } from "./socket/socket.js";

// JWT secret ke bina auth chal hi nahi sakta — shuru me hi saaf error do
if (!process.env.JWT_SECRET_KEY) {
  console.error("JWT_SECRET_KEY set nahi hai. backend/.env ya Render Environment me daalo.");
  process.exit(1);
}

// Render apna PORT env me deta hai — usi pe listen karna zaroori hai
const PORT = process.env.PORT || 3000;

// Render proxy ke peeche hai — rate limiter ko asli IP mile isliye
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security headers (CSP band hai kyunki ye JSON API hai + optional SPA serve karta hai)
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Health check — frontend isse pata karta hai ki image upload on hai ya nahi
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    db: isDbConnected() ? "connected" : "disconnected",
    imageUpload: isCloudinaryConfigured(),
    maxImageMb: MAX_IMAGE_MB,
  });
});

// DB connect nahi hai to request latakne ki jagah turant 503 bhejo
app.use("/api", (req, res, next) => {
  if (isDbConnected()) return next();
  res.status(503).json({
    status: false,
    message: "Server is starting up (database not connected). Please try again shortly.",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/message", messageRouter);
app.use("/api/admin", adminRouter);

// Galat API route pe 404 JSON
app.use("/api", (req, res) => {
  res.status(404).json({ status: false, message: "Route not found" });
});

// Agar frontend ka build (../frontend/dist) maujood hai to wahi serve karo —
// isse ek hi Render service me poora app chal sakta hai. Nahi hai to simple status JSON.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../frontend/dist");
if (fs.existsSync(path.join(distDir, "index.html"))) {
  app.use(express.static(distDir, { index: false, maxAge: "1h" }));
  app.get(/^\/(?!api|socket\.io).*/, (req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({ status: "ok", message: "Talko backend running" });
  });
}

// Global error handler — multer/file errors ko friendly message me badlo
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Image ${MAX_IMAGE_MB}MB se chhoti honi chahiye`
        : "Invalid file upload";
    return res.status(400).json({ status: false, message });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ status: false, message: "Request is too large" });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({
    status: false,
    // Production me internal error details user ko mat dikhao
    message: status >= 500 && isProduction ? "Something went wrong" : err.message,
  });
});

// Pehle port open karo, DB background me connect (retry ke saath) hoga
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
connectDB();
