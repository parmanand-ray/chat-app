import express from "express";
import { editProfile, getAllUser, getCurrentUser } from "../controllers/user.controllers.js";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";

const userRouter = express.Router();

// Saare routes login ke baad hi
userRouter.use(isAuth);
userRouter.get("/current", getCurrentUser);
userRouter.get("/all-users", getAllUser);
userRouter.put("/profile", upload.single("image"), editProfile);

export default userRouter;
