import bcrypt from "bcryptjs";
import crypto from "crypto";
import { getClientUrl, sendResetEmail } from "../utils/mailer.js";
import User from "../models/user.model.js";
import { cookieOptions, setAuthCookie } from "../config/generateToken.js";
import { EMAIL_RE, USERNAME_RE, publicUser, selfUser } from "../utils/validators.js";
import { io } from "../socket/socket.js";

// Password hash karne ka ek hi tareeka — signup aur reset dono yahi use karte hain
const hashPassword = (password) => bcrypt.hash(password, 10);

// Naya account banao
export const signUp = async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    // Pehle input validate karo, phir hi DB pe jao
    if (!username || !email || !password) {
      return res.status(400).json({ status: false, message: "All fields are mandatory" });
    }
    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        status: false,
        message: "Username must be 3–20 characters: letters, numbers, _ or . only",
      });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ status: false, message: "Please enter a valid email" });
    }
    if (password.length < 6 || password.length > 128) {
      return res
        .status(400)
        .json({ status: false, message: "Password should be at least 6 characters" });
    }

    // Check karo email/username pehle se to nahi hai
    const existing = await User.find({ $or: [{ username }, { email }] }).select(
      "username email",
    );
    if (existing.some((u) => u.email === email)) {
      return res.status(409).json({ status: false, message: "Email already exists" });
    }
    if (existing.some((u) => u.username === username)) {
      return res.status(409).json({ status: false, message: "Username already exists" });
    }

    const hashedPassword = await hashPassword(password);
    const newUser = await User.create({ username, email, password: hashedPassword });

    setAuthCookie(res, newUser._id);
    // Baaki online users ki list me naya user turant dikhe
    io.emit("userUpdated", publicUser(newUser));
    return res.status(201).json({
      status: true,
      message: "Account created successfully",
      user: selfUser(newUser),
    });
  } catch (error) {
    // Do requests ek saath aayi to unique index 11000 error deta hai
    if (error.code === 11000) {
      return res.status(409).json({ status: false, message: "Email or username already exists" });
    }
    next(error);
  }
};

// Username ya email + password se login
export const login = async (req, res, next) => {
  try {
    const loginID = String(req.body.loginID || "").trim();
    const password = String(req.body.password || "");

    if (!loginID || !password) {
      return res.status(400).json({ status: false, message: "All fields are mandatory" });
    }

    const user = await User.findOne({
      $or: [
        { username: loginID },
        { username: loginID.toLowerCase() },
        { email: loginID.toLowerCase() },
      ],
    });

    // User na mile ya password galat ho — dono case me same message (account enumeration se bachav)
    const valid = user ? await bcrypt.compare(password, user.password) : false;
    if (!valid) {
      return res.status(401).json({ status: false, message: "Invalid credentials" });
    }

    setAuthCookie(res, user._id);
    return res.status(200).json({
      status: true,
      message: "Logged in successfully",
      user: selfUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// Logout — cookie clear karte waqt same options dene padte hain, warna browser cookie delete nahi karta
export const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ status: true, message: "Logged out successfully" });
};

// ================= Forgot / Reset password =================

const RESET_TTL_MS = 30 * 60 * 1000; // 30 minute
const GENERIC_FORGOT_MSG = "If an account with that email exists, a reset link has been sent";
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// Step 1: email lo, token banao, link bhejo. Response hamesha same — taaki koi pata na laga sake
// ki kaunsa email registered hai.
export const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ status: false, message: "Please enter a valid email" });
    }

    const user = await User.findOne({ email });
    if (user) {
      // Random token sirf email me jaata hai; DB me uska sha256 hash. Naya request purana token replace karta hai.
      const token = crypto.randomBytes(32).toString("hex");
      user.resetPasswordTokenHash = hashToken(token);
      user.resetPasswordExpires = new Date(Date.now() + RESET_TTL_MS);
      await user.save();

      const url = `${getClientUrl()}/reset-password/${token}`;
      await sendResetEmail({ to: user.email, name: user.name || user.username, url });
    }

    return res.status(200).json({ status: true, message: GENERIC_FORGOT_MSG });
  } catch (error) {
    next(error);
  }
};

// Token valid aur expire nahi hua ho to user lao (hash + expiry fields ke saath)
const findUserByResetToken = (token) => {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return null;
  return User.findOne({
    resetPasswordTokenHash: hashToken(token),
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordTokenHash +resetPasswordExpires");
};

const INVALID_TOKEN_MSG = "This reset link is invalid or has expired. Please request a new one.";

// Reset page khulte hi check: link abhi valid hai ya nahi
export const checkResetToken = async (req, res, next) => {
  try {
    const user = await findUserByResetToken(req.params.token);
    if (!user) return res.status(400).json({ status: false, message: INVALID_TOKEN_MSG });
    return res.status(200).json({ status: true });
  } catch (error) {
    next(error);
  }
};

// Step 2: naya password set karo — token ek hi baar chalega (success pe clear)
export const resetPassword = async (req, res, next) => {
  try {
    const password = String(req.body.password || "");
    if (password.length < 8 || password.length > 128) {
      return res
        .status(400)
        .json({ status: false, message: "Password must be at least 8 characters" });
    }

    const user = await findUserByResetToken(req.params.token);
    if (!user) return res.status(400).json({ status: false, message: INVALID_TOKEN_MSG });

    // Signup wala hi hashing path (bcrypt, 10 rounds)
    user.password = await hashPassword(password);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res
      .status(200)
      .json({ status: true, message: "Password updated. You can now log in with your new password." });
  } catch (error) {
    next(error);
  }
};
