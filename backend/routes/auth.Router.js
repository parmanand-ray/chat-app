import express from "express";
import {
  checkResetToken,
  forgotPassword,
  login,
  logout,
  resetPassword,
  signUp,
} from "../controllers/auth.controllers.js";
import { authLimiter, forgotPasswordLimiter, resetPasswordLimiter } from "../middlewares/rateLimit.js";

const authRouter = express.Router();

// Signup/login pe rate limit lagaya hai (brute-force se bachav)
authRouter.post("/signup", authLimiter, signUp);
authRouter.post("/login", authLimiter, login);
authRouter.post("/logout", logout);

// Forgot password flow (rate limited)
authRouter.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
authRouter.get("/reset-password/:token", resetPasswordLimiter, checkResetToken);
authRouter.post("/reset-password/:token", resetPasswordLimiter, resetPassword);

export default authRouter;
