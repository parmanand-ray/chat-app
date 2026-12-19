import User from "../models/user.model.js";

// isAuth ke baad chalta hai — DB se role check karo (token pe bharosa nahi)
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("role");
    if (!user || user.role !== "admin") {
      return res
        .status(403)
        .json({ status: false, message: "Admin access required" });
    }
    next();
  } catch (error) {
    next(error);
  }
};

export default isAdmin;
