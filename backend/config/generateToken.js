import jwt from "jsonwebtoken";

// Production (Render) pe frontend aur backend alag domain pe hain, isliye cookie ko
// sameSite "none" + secure chahiye. Local pe http hai, to "lax" + non-secure.
export const isProduction =
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";

export const TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 din

export const cookieOptions = () => ({
  httpOnly: true, // JS se cookie read nahi ho sakti (XSS se bachav)
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  path: "/",
});

// User id se JWT banao
const genToken = (userId) =>
  jwt.sign({ userId: String(userId) }, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
  });

// Login/signup ke baad cookie set karne ka helper
export const setAuthCookie = (res, userId) => {
  res.cookie("token", genToken(userId), {
    ...cookieOptions(),
    maxAge: TOKEN_MAX_AGE,
  });
};

export default genToken;
