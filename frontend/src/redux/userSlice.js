import { createSlice } from "@reduxjs/toolkit";

// Sidebar ko latest message ke hisaab se sort karo
const sortByRecent = (users) =>
  users.sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0));

const initialState = {
  userData: null, // logged-in user
  authChecked: false, // pehli baar /current check ho gaya?
  allUsers: null, // baaki users + last message + unread
  selectedUserId: null, // abhi kaunsi chat khuli hai
  onlineUsers: [],
  typing: {}, // { [userId]: true } — kaun abhi type kar raha hai
  socketConnected: false,
  features: { imageUpload: false, maxImageMb: 5 }, // backend /api/health se
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
      state.authChecked = true;
    },
    // Logout / session expire — sab kuch reset (features rehne do)
    clearSession: (state) => ({ ...initialState, authChecked: true, features: state.features }),
    setAllUser: (state, action) => {
      state.allUsers = action.payload ? sortByRecent([...action.payload]) : null;
    },
    setSelectedUser: (state, action) => {
      // Purane code se compatible: pura user object ya sirf id dono chalega
      const value = action.payload;
      state.selectedUserId = value ? String(value._id || value) : null;
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = (action.payload || []).map(String);
    },
    setSocketConnected: (state, action) => {
      state.socketConnected = action.payload;
    },
    setFeatures: (state, action) => {
      state.features = { ...state.features, ...action.payload };
    },
    setTyping: (state, action) => {
      const { userId, isTyping } = action.payload;
      if (isTyping) state.typing[userId] = true;
      else delete state.typing[userId];
    },
    // Naya message aaya/gaya — sidebar preview, time aur unread badge update
    applyNewMessage: (state, action) => {
      const { message, myId, isOpen } = action.payload;
      const incoming = String(message.sender) !== String(myId);
      const otherId = String(incoming ? message.sender : message.receiver);
      const user = state.allUsers?.find((u) => String(u._id) === otherId);
      if (!user) return;
      user.lastMessage = message;
      user.lastMessageAt = message.createdAt;
      if (incoming && !isOpen) user.unreadCount = (user.unreadCount || 0) + 1;
      if (incoming) delete state.typing[otherId];
      sortByRecent(state.allUsers);
    },
    // Edit/delete hua aur wahi last message tha to preview bhi badlo
    applyMessageUpdate: (state, action) => {
      const msg = action.payload;
      state.allUsers?.forEach((u) => {
        if (u.lastMessage && String(u.lastMessage._id) === String(msg._id)) u.lastMessage = msg;
      });
    },
    setUnread: (state, action) => {
      const user = state.allUsers?.find((u) => String(u._id) === String(action.payload.userId));
      if (user) user.unreadCount = action.payload.count;
    },
    setLastSeen: (state, action) => {
      const user = state.allUsers?.find((u) => String(u._id) === String(action.payload.userId));
      if (user) user.lastSeen = action.payload.lastSeen;
    },
    // Kisi ne profile update kiya / naya user aaya — list me add ya update
    upsertUser: (state, action) => {
      if (!state.allUsers) return;
      const incoming = action.payload;
      const existing = state.allUsers.find((u) => String(u._id) === String(incoming._id));
      if (existing) Object.assign(existing, incoming);
      else state.allUsers.push({ ...incoming, lastMessage: null, lastMessageAt: null, unreadCount: 0 });
    },
    removeUser: (state, action) => {
      const id = String(action.payload);
      if (state.allUsers) state.allUsers = state.allUsers.filter((u) => String(u._id) !== id);
      if (state.selectedUserId === id) state.selectedUserId = null;
    },
  },
});

export const {
  setUserData,
  clearSession,
  setAllUser,
  setSelectedUser,
  setOnlineUsers,
  setSocketConnected,
  setFeatures,
  setTyping,
  applyNewMessage,
  applyMessageUpdate,
  setUnread,
  setLastSeen,
  upsertUser,
  removeUser,
} = userSlice.actions;

// Selected user ka pura object (allUsers se nikala, taaki updates apne aap dikhein)
export const selectSelectedUser = (state) =>
  state.user.allUsers?.find((u) => String(u._id) === state.user.selectedUserId) || null;

export default userSlice.reducer;
