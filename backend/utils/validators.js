import mongoose from "mongoose";

// Chhote validation helpers — controllers me baar baar same code na likhna pade
export const isValidId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_RE = /^[a-zA-Z0-9_.]{3,20}$/;

export const cleanString = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

// Sirf wahi fields jo dusre users ko dikhni chahiye (email/password kabhi nahi)
export const PUBLIC_USER_FIELDS = "name username image bio lastSeen createdAt";

export const publicUser = (user) => ({
  _id: user._id,
  name: user.name || "",
  username: user.username,
  image: user.image || "",
  bio: user.bio || "",
  lastSeen: user.lastSeen || null,
  createdAt: user.createdAt,
});

// Logged-in user ko apni details (email + role bhi) — password kabhi nahi
export const selfUser = (user) => ({
  ...publicUser(user),
  email: user.email,
  role: user.role,
});
