import jwt from "jsonwebtoken";

// Har protected route pe cookie wala JWT verify karo aur req.userId set karo
const isAuth = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ status: false, message: "Please login first" });
  }

  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.userId = String(userId);
    next();
  } catch {
    return res
      .status(401)
      .json({ status: false, message: "Session expired, please login again" });
  }
};

export default isAuth;
