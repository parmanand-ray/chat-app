import mongoose from "mongoose";

// DB se connect karo — fail hone pe server crash nahi hoga, thodi der baad dobara try karega
// (Render pe port open rehna zaroori hai, warna "No open ports detected" aata hai)
const RETRY_MS = 5000;

const connectDB = async () => {
  const uri = process.env.MONGODB_URL;
  if (!uri) {
    console.error(
      "MONGODB_URL set nahi hai. backend/.env (ya Render Environment) me MONGODB_URL daalo.",
    );
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log("DB connected successfully");
  } catch (err) {
    // Atlas pe IP whitelist (0.0.0.0/0) aur sahi password check karna — ye common reason hai
    console.error(`DB ERROR: ${err.message}. ${RETRY_MS / 1000}s me retry karenge...`);
    setTimeout(connectDB, RETRY_MS);
  }
};

// Helper: abhi DB ready hai ya nahi
export const isDbConnected = () => mongoose.connection.readyState === 1;

export default connectDB;
