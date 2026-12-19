import uploadOnCloude, { isCloudinaryConfigured } from "../config/cloudinary.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { emitToUser, markConversationRead } from "../socket/socket.js";
import { isValidId } from "../utils/validators.js";

const MAX_LENGTH = 2000;
// Reply preview ke liye sirf ye fields chahiye
const REPLY_FIELDS = "message image sender deletedAt";
// Sirf yahi emojis allowed — random strings DB me na jaayein
export const ALLOWED_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

// Message dono participants (sender + receiver, sab tabs) ko bhejo
const broadcast = (event, msg) => {
  emitToUser(msg.sender, event, msg);
  if (String(msg.sender) !== String(msg.receiver)) emitToUser(msg.receiver, event, msg);
};

const isParticipant = (msg, userId) =>
  String(msg.sender) === userId || String(msg.receiver) === userId;

// Naya message bhejo (text, image, ya dono; optional replyTo)
export const sendMessage = async (req, res, next) => {
  try {
    const sender = req.userId;
    const { receiver } = req.params;
    const text = typeof req.body.message === "string" ? req.body.message.trim() : "";

    if (!isValidId(receiver)) {
      return res.status(400).json({ status: false, message: "Invalid receiver" });
    }
    if (receiver === sender) {
      return res.status(400).json({ status: false, message: "You can't message yourself" });
    }
    if (!text && !req.file) {
      return res.status(400).json({ status: false, message: "Message or image is required" });
    }
    if (text.length > MAX_LENGTH) {
      return res
        .status(400)
        .json({ status: false, message: `Message max ${MAX_LENGTH} characters ka ho sakta hai` });
    }
    if (!(await User.exists({ _id: receiver }))) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    // Reply sirf isi conversation ke message ka ho sakta hai
    let replyTo = null;
    if (req.body.replyTo) {
      const ok =
        isValidId(req.body.replyTo) &&
        (await Message.exists({
          _id: req.body.replyTo,
          $or: [
            { sender, receiver },
            { sender: receiver, receiver: sender },
          ],
        }));
      if (!ok) {
        return res.status(400).json({ status: false, message: "Invalid reply message" });
      }
      replyTo = req.body.replyTo;
    }

    let image = "";
    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          status: false,
          message: "Image sharing is not configured on this server",
        });
      }
      image = await uploadOnCloude(req.file.buffer, "talko/messages");
      if (!image) {
        return res.status(502).json({ status: false, message: "Image upload failed, try again" });
      }
    }

    const saved = await Message.create({ sender, receiver, message: text, image, replyTo });

    // Conversation ka lastMessage update karo (nahi hai to nayi banao)
    const conversation = await Conversation.findOne({
      participants: { $all: [sender, receiver] },
    });
    if (conversation) {
      conversation.lastMessage = saved._id;
      await conversation.save();
    } else {
      await Conversation.create({ participants: [sender, receiver], lastMessage: saved._id });
    }

    await saved.populate("replyTo", REPLY_FIELDS);
    const payload = saved.toObject();

    // Real-time: receiver ko aur sender ke dusre tabs ko message pahunchao
    broadcast("newMessage", payload);

    return res.status(201).json({ status: true, message: "Message sent", data: payload });
  } catch (error) {
    next(error);
  }
};

// Ek chat ke saare messages + incoming unread ko read mark karo
export const getMessages = async (req, res, next) => {
  try {
    const me = req.userId;
    const { receiver } = req.params;
    if (!isValidId(receiver)) {
      return res.status(400).json({ status: false, message: "Invalid user" });
    }

    const messages = await Message.find({
      $or: [
        { sender: me, receiver },
        { sender: receiver, receiver: me },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("replyTo", REPLY_FIELDS)
      .lean();

    await markConversationRead(me, receiver);

    return res.status(200).json({ status: true, messages });
  } catch (error) {
    next(error);
  }
};

// Apna message edit karo
export const editMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const text = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (!isValidId(id)) {
      return res.status(400).json({ status: false, message: "Invalid message" });
    }

    const msg = await Message.findById(id);
    if (!msg || msg.deletedAt) {
      return res.status(404).json({ status: false, message: "Message not found" });
    }
    if (String(msg.sender) !== req.userId) {
      return res.status(403).json({ status: false, message: "You can only edit your own messages" });
    }
    if (!text && !msg.image) {
      return res.status(400).json({ status: false, message: "Message can't be empty" });
    }
    if (text.length > MAX_LENGTH) {
      return res.status(400).json({ status: false, message: "Message is too long" });
    }

    msg.message = text;
    msg.editedAt = new Date();
    await msg.save();
    await msg.populate("replyTo", REPLY_FIELDS);

    const payload = msg.toObject();
    broadcast("messageUpdated", payload);
    res.status(200).json({ status: true, data: payload });
  } catch (error) {
    next(error);
  }
};

// Apna message sabke liye delete karo (soft delete — "This message was deleted" dikhega)
export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ status: false, message: "Invalid message" });
    }

    const msg = await Message.findById(id);
    if (!msg || msg.deletedAt) {
      return res.status(404).json({ status: false, message: "Message not found" });
    }
    if (String(msg.sender) !== req.userId) {
      return res
        .status(403)
        .json({ status: false, message: "You can only delete your own messages" });
    }

    msg.message = "";
    msg.image = "";
    msg.reactions = [];
    msg.replyTo = null;
    msg.deletedAt = new Date();
    await msg.save();

    const payload = msg.toObject();
    broadcast("messageUpdated", payload);
    res.status(200).json({ status: true, data: payload });
  } catch (error) {
    next(error);
  }
};

// Emoji reaction toggle: same emoji dobara = hata do, alag emoji = replace
export const reactToMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { emoji } = req.body;
    if (!isValidId(id)) {
      return res.status(400).json({ status: false, message: "Invalid message" });
    }
    if (!ALLOWED_REACTIONS.includes(emoji)) {
      return res.status(400).json({ status: false, message: "Reaction not allowed" });
    }

    const msg = await Message.findById(id);
    if (!msg || msg.deletedAt || !isParticipant(msg, req.userId)) {
      return res.status(404).json({ status: false, message: "Message not found" });
    }

    const existing = msg.reactions.find((r) => String(r.user) === req.userId);
    msg.reactions = msg.reactions.filter((r) => String(r.user) !== req.userId);
    if (!existing || existing.emoji !== emoji) {
      msg.reactions.push({ user: req.userId, emoji });
    }
    await msg.save();
    await msg.populate("replyTo", REPLY_FIELDS);

    const payload = msg.toObject();
    broadcast("messageUpdated", payload);
    res.status(200).json({ status: true, data: payload });
  } catch (error) {
    next(error);
  }
};
