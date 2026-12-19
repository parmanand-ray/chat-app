import { isProduction } from "./generateToken.js";

// FRONTEND_URL me ek ya comma se alag kai URLs ho sakte hain
// e.g. FRONTEND_URL=https://talko-4x7q.onrender.com,http://localhost:5173
const getAllowedOrigins = () =>
  (process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean);

const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

// Express cors aur socket.io dono ke liye same origin check
export const corsOrigin = (origin, callback) => {
  // origin nahi hai = same-origin request ya curl/server-to-server
  if (!origin) return callback(null, true);
  if (getAllowedOrigins().includes(origin)) return callback(null, true);
  // Development me localhost ke kisi bhi port ko allow karo
  if (!isProduction && LOCALHOST.test(origin)) return callback(null, true);
  return callback(null, false);
};
