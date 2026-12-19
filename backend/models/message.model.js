import mongoose from "mongoose";

// Ek user ka ek reaction (ek user ek message pe ek hi emoji laga sakta hai)
const reactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, required: true },
  },
  { _id: false },
);

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, default: "", maxlength: 2000 },
    image: { type: String, default: "" },
    // Naya: kis message ka reply hai (quote dikhane ke liye)
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
    // Naya: emoji reactions
    reactions: { type: [reactionSchema], default: [] },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
    // Naya: edit / delete tracking
    editedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Chat load karne aur unread count nikalne ki queries fast rahen
messageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });
messageSchema.index({ receiver: 1, isRead: 1 });

const Message = mongoose.model("Message", messageSchema);
export default Message;
