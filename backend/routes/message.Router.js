import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { messageLimiter } from "../middlewares/rateLimit.js";
import {
  deleteMessage,
  editMessage,
  getMessages,
  reactToMessage,
  sendMessage,
} from "../controllers/message.controllers.js";

const messageRouter = express.Router();

messageRouter.use(isAuth);
messageRouter.get("/get/:receiver", getMessages);
messageRouter.post("/send/:receiver", messageLimiter, upload.single("image"), sendMessage);
// Naye routes: edit, delete aur reaction
messageRouter.patch("/:id", messageLimiter, editMessage);
messageRouter.delete("/:id", messageLimiter, deleteMessage);
messageRouter.post("/:id/react", messageLimiter, reactToMessage);

export default messageRouter;
