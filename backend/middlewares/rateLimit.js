import { rateLimit } from "express-rate-limit";

// Login/signup pe brute-force rokne ke liye: 15 min me max 30 tries per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: false, message: "Too many attempts, please try again later" },
});

// Message spam rokne ke liye: 1 min me max 120 requests per IP
export const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: false, message: "You're sending too fast, slow down a bit" },
});

// Forgot password (email bhejna): 15 min me max 5 requests per IP — email spam rokne ke liye
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: false, message: "Too many reset requests, please try again later" },
});

// Reset link check + naya password: 15 min me max 20 requests per IP — token guessing rokne ke liye
export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: false, message: "Too many attempts, please try again later" },
});
