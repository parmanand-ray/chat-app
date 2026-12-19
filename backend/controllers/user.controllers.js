import mongoose from "mongoose";
import User from "../models/user.model.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import uploadOnCloude, { isCloudinaryConfigured } from "../config/cloudinary.js";
import { io } from "../socket/socket.js";
import {
  PUBLIC_USER_FIELDS,
  cleanString,
  publicUser,
  selfUser,
} from "../utils/validators.js";

// Logged-in user ki details
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }
    res.status(200).json({ status: true, user: selfUser(user) });
  } catch (error) {
    next(error);
  }
};

// Profile edit: name, bio aur avatar (avatar sirf tab jab Cloudinary configured ho)
export const editProfile = async (req, res, next) => {
  try {
    const updateData = {};
    if (req.body.name !== undefined) updateData.name = cleanString(req.body.name, 50);
    if (req.body.bio !== undefined) updateData.bio = cleanString(req.body.bio, 160);
    if (req.body.removeImage === "true") updateData.image = "";

    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          status: false,
          message: "Image upload is not configured on this server",
        });
      }
      const imgUrl = await uploadOnCloude(req.file.buffer, "talko/avatars");
      // Pehle yaha return missing tha — error ke baad bhi code chalta tha (headers already sent crash)
      if (!imgUrl) {
        return res.status(502).json({ status: false, message: "Image upload failed" });
      }
      updateData.image = imgUrl;
    }

    const updatedUser = await User.findByIdAndUpdate(req.userId, updateData, {
      returnDocument: "after",
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    // Baaki sab users ki list me naya naam/photo turant dikhe
    io.emit("userUpdated", publicUser(updatedUser));

    res.status(200).json({
      status: true,
      message: "Profile updated successfully",
      user: selfUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

// Sidebar ke liye: baaki saare users + last message + unread count
export const getAllUser = async (req, res, next) => {
  try {
    const userId = req.userId;
    const myId = new mongoose.Types.ObjectId(userId);

    // Sirf public fields — pehle sabka email bhi jaa raha tha
    const [allUsers, conversations, unreadCounts] = await Promise.all([
      User.find({ _id: { $ne: userId } }).select(PUBLIC_USER_FIELDS).lean(),
      Conversation.find({ participants: userId }).populate("lastMessage").lean(),
      Message.aggregate([
        { $match: { receiver: myId, isRead: false } },
        { $group: { _id: "$sender", count: { $sum: 1 } } },
      ]),
    ]);

    const unreadMap = new Map(unreadCounts.map((item) => [String(item._id), item.count]));

    const conversationMap = new Map();
    conversations.forEach((conversation) => {
      const otherId = conversation.participants.find((id) => String(id) !== userId);
      if (otherId) {
        conversationMap.set(String(otherId), {
          lastMessage: conversation.lastMessage || null,
          lastMessageAt: conversation.lastMessage?.createdAt || conversation.updatedAt,
        });
      }
    });

    const users = allUsers
      .map((user) => {
        const chat = conversationMap.get(String(user._id));
        return {
          ...publicUser(user),
          lastMessage: chat?.lastMessage || null,
          lastMessageAt: chat?.lastMessageAt || null,
          unreadCount: unreadMap.get(String(user._id)) || 0,
        };
      })
      .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0));

    res.status(200).json({ status: true, user: users });
  } catch (error) {
    next(error);
  }
};
