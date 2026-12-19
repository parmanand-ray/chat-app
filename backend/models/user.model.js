import mongoose from "mongoose";

// User schema — password hamesha bcrypt hash ke form me save hota hai
const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 50, default: "" },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 20,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true },
    image: { type: String, default: "" },
    // Naya: chhota sa "about" text profile pe dikhane ke liye
    bio: { type: String, trim: true, maxlength: 160, default: "" },
    // Naya: user last kab online tha ("last seen 5 min ago")
    lastSeen: { type: Date, default: null },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // Forgot password: sirf token ka sha256 hash + expiry save hota hai (asli token kabhi DB me nahi).
    // select: false = normal queries me ye fields kabhi bahar nahi jaati
    resetPasswordTokenHash: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
