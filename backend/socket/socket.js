import { Server } from "socket.io";
import express from "express";
import http from "http";
import jwt from "jsonwebtoken";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { corsOrigin } from "../config/cors.js";
import { isValidId } from "../utils/validators.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: corsOrigin, credentials: true },
});

// userId -> kitne sockets (tabs/devices) open hain. 0 hone pe hi user offline hota hai.
const onlineCounts = new Map();

export const getOnlineUserIds = () => [...onlineCounts.keys()];

// Har user apne userId wale "room" me join karta hai — isse multiple tabs me bhi event pahunchta hai
export const emitToUser = (userId, event, payload) => {
  io.to(String(userId)).emit(event, payload);
};

// Cookie header se token nikaalne ka chhota parser
const parseCookies = (header = "") =>
  Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim().split("="))
      .filter(([key]) => key)
      .map(([key, ...rest]) => [key, decodeURIComponent(rest.join("="))]),
  );

// readerId ne otherId ke saare unread messages padh liye — DB update + dono ko batao
export const markConversationRead = async (readerId, otherId) => {
  if (!isValidId(String(otherId))) return 0;
  const readAt = new Date();
  const result = await Message.updateMany(
    { sender: otherId, receiver: readerId, isRead: false },
    { $set: { isRead: true, readAt } },
  );
  if (result.modifiedCount > 0) {
    // Sender ko blue ticks dikhane ke liye
    emitToUser(otherId, "messagesRead", { by: String(readerId), readAt });
  }
  // Reader ke dusre tabs me bhi unread badge clear ho jaaye
  emitToUser(readerId, "unreadCleared", { userId: String(otherId) });
  return result.modifiedCount;
};

// Socket connect hone se pehle cookie wala JWT verify karo — pehle client khud userId bhejta tha
// (koi bhi kisi aur ka userId bhej ke uske messages dekh sakta tha), ab server khud decide karta hai
io.use((socket, next) => {
  try {
    const { token } = parseCookies(socket.handshake.headers.cookie);
    if (!token) return next(new Error("Unauthorized"));
    const { userId } = jwt.verify(token, process.env.JWT_SECRET_KEY);
    socket.userId = String(userId);
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;
  socket.join(userId);

  // Socket connect hone pe user ko online mark karo
  onlineCounts.set(userId, (onlineCounts.get(userId) || 0) + 1);
  io.emit("onlineUsers", getOnlineUserIds());

  // Typing indicator — sirf receiver ko bhejo
  socket.on("typing", (payload = {}) => {
    const to = String(payload.to || "");
    if (!isValidId(to) || to === userId) return;
    emitToUser(to, "typing", { from: userId, isTyping: Boolean(payload.isTyping) });
  });

  // Chat khuli hai aur naya message aaya — read mark karo (reader = authenticated user hi)
  socket.on("markRead", async (payload = {}) => {
    try {
      await markConversationRead(userId, String(payload.from || ""));
    } catch (error) {
      console.error("markRead error:", error.message);
    }
  });

  socket.on("disconnect", async () => {
    const count = (onlineCounts.get(userId) || 1) - 1;
    if (count > 0) {
      onlineCounts.set(userId, count);
      return;
    }
    // Last tab bhi band — offline + lastSeen save karo
    onlineCounts.delete(userId);
    const lastSeen = new Date();
    io.emit("onlineUsers", getOnlineUserIds());
    io.emit("userOffline", { userId, lastSeen });
    try {
      await User.updateOne({ _id: userId }, { $set: { lastSeen } });
    } catch (error) {
      console.error("lastSeen update error:", error.message);
    }
  });
});

export { server, app, io };
