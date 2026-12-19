import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import uploadOnCloude, { isCloudinaryConfigured } from "../config/cloudinary.js";
import { io } from "../socket/socket.js";
import { EMAIL_RE, USERNAME_RE, cleanString, isValidId } from "../utils/validators.js";

// Admin: saare users (password ke bina)
export const getAllUsersAdmin = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ status: true, users });
  } catch (error) {
    next(error);
  }
};

// Admin: kisi user ko edit karo (validation ke saath)
export const updateUserAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }

    const { username, email, role } = req.body;
    const updateData = {};
    if (req.body.name !== undefined) updateData.name = cleanString(req.body.name, 50);
    if (username) {
      if (!USERNAME_RE.test(username)) {
        return res.status(400).json({ status: false, message: "Invalid username" });
      }
      updateData.username = username.trim();
    }
    if (email) {
      if (!EMAIL_RE.test(email.trim())) {
        return res.status(400).json({ status: false, message: "Invalid email" });
      }
      updateData.email = email.trim().toLowerCase();
    }
    if (role) {
      if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ status: false, message: "Invalid role" });
      }
      // Admin khud ko demote na kar de (warna panel se lock out ho jaayega)
      if (id === req.userId && role !== "admin") {
        return res.status(400).json({ status: false, message: "You can't remove your own admin role" });
      }
      updateData.role = role;
    }

    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res
          .status(503)
          .json({ status: false, message: "Image upload is not configured on this server" });
      }
      const imgUrl = await uploadOnCloude(req.file.buffer, "talko/avatars");
      if (!imgUrl) {
        return res.status(502).json({ status: false, message: "Image upload failed" });
      }
      updateData.image = imgUrl;
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      returnDocument: "after",
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ status: false, message: "User not found" });
    }
    res.status(200).json({ status: true, message: "User updated", user: updatedUser });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ status: false, message: "Email or username already taken" });
    }
    next(error);
  }
};

// Admin: user delete + uske messages/conversations bhi saaf karo
export const deleteUserAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }
    if (id === req.userId) {
      return res.status(400).json({ status: false, message: "You can't delete your own account here" });
    }

    const deletedUser = await User.findByIdAndDelete(id).select("-password");
    if (!deletedUser) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    await Promise.all([
      Message.deleteMany({ $or: [{ sender: id }, { receiver: id }] }),
      Conversation.deleteMany({ participants: id }),
    ]);
    // Sabki sidebar se ye user hata do
    io.emit("userDeleted", { userId: id });

    res.status(200).json({ status: true, message: "User deleted", user: deletedUser });
  } catch (error) {
    next(error);
  }
};
