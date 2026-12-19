import { createSlice } from "@reduxjs/toolkit";

// Abhi khuli chat ke messages
const messageSlice = createSlice({
  name: "message",
  initialState: { chatId: null, messages: [], loading: false, error: null },
  reducers: {
    startLoading: (state, action) => {
      state.chatId = action.payload;
      state.messages = [];
      state.loading = true;
      state.error = null;
    },
    setMessages: (state, action) => {
      const { chatId, messages } = action.payload;
      if (chatId !== state.chatId) return; // purani request ka jawab — ignore
      state.messages = messages;
      state.loading = false;
    },
    setError: (state, action) => {
      if (action.payload.chatId !== state.chatId) return;
      state.loading = false;
      state.error = action.payload.error;
    },
    // Duplicate se bachao: HTTP response aur socket dono se same message aa sakta hai
    addMessage: (state, action) => {
      const msg = action.payload;
      if (!state.messages.some((m) => m._id === msg._id)) state.messages.push(msg);
    },
    // Edit / delete / reaction ke baad message replace karo
    updateMessage: (state, action) => {
      const msg = action.payload;
      const idx = state.messages.findIndex((m) => m._id === msg._id);
      if (idx !== -1) state.messages[idx] = msg;
      // Jin messages ne isko quote kiya tha unka preview bhi update karo
      state.messages.forEach((m) => {
        if (m.replyTo && m.replyTo._id === msg._id) {
          m.replyTo = { ...m.replyTo, message: msg.message, image: msg.image, deletedAt: msg.deletedAt };
        }
      });
    },
    // Samne wale ne padh liya — mere bheje messages pe double tick
    markReadBy: (state, action) => {
      const { by, readAt } = action.payload;
      state.messages.forEach((m) => {
        if (String(m.receiver) === String(by) && !m.isRead) {
          m.isRead = true;
          m.readAt = readAt;
        }
      });
    },
    resetMessages: (state) => {
      state.chatId = null;
      state.messages = [];
      state.loading = false;
      state.error = null;
    },
  },
});

export const { startLoading, setMessages, setError, addMessage, updateMessage, markReadBy, resetMessages } =
  messageSlice.actions;
export default messageSlice.reducer;
