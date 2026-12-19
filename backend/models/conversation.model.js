import mongoose from "mongoose";

// Do users ke beech ek conversation. Messages ka array yaha store nahi karte
// (warna document bahut bada ho jaata) — sirf lastMessage sidebar preview ke liye.
const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
  },
  { timestamps: true },
);

conversationSchema.index({ participants: 1 });

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
