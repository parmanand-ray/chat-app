import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { connectSocket, disconnectSocket } from "../lib/socket";
import { store } from "../redux/store";
import {
  applyMessageUpdate,
  applyNewMessage,
  removeUser,
  setLastSeen,
  setOnlineUsers,
  setSocketConnected,
  setTyping,
  setUnread,
  upsertUser,
} from "../redux/userSlice";
import { addMessage, markReadBy, updateMessage } from "../redux/messageSlice";
import { fetchAllUsers } from "./useBootstrap";

// Typing indicator apne aap 4s baad hat jaaye (agar "stop" event miss ho jaaye)
const typingTimers = new Map();

// Saare real-time socket events yaha handle hote hain (ek hi jagah)
export default function useSocketEvents() {
  const dispatch = useDispatch();
  const myId = useSelector((s) => s.user.userData?._id);

  useEffect(() => {
    if (!myId) {
      disconnectSocket();
      return;
    }

    const socket = connectSocket();
    const openChatId = () => store.getState().user.selectedUserId;

    socket.on("connect", () => dispatch(setSocketConnected(true)));
    socket.on("disconnect", () => dispatch(setSocketConnected(false)));
    socket.on("connect_error", () => dispatch(setSocketConnected(false)));

    socket.on("onlineUsers", (ids) => dispatch(setOnlineUsers(ids)));

    socket.on("newMessage", (msg) => {
      const incoming = String(msg.sender) !== String(myId);
      const otherId = String(incoming ? msg.sender : msg.receiver);
      const isOpen = openChatId() === otherId;

      if (isOpen) {
        dispatch(addMessage(msg));
        // Chat khuli hai to turant read mark karo (blue ticks)
        if (incoming && document.visibilityState === "visible") {
          socket.emit("markRead", { from: otherId });
        }
      }

      const known = store.getState().user.allUsers?.some((u) => String(u._id) === otherId);
      if (known) {
        dispatch(applyNewMessage({ message: msg, myId, isOpen: isOpen && document.visibilityState === "visible" }));
      } else {
        // Naya user (list load hone ke baad signup kiya) — list refresh karo
        fetchAllUsers(dispatch).catch(() => {});
      }
    });

    socket.on("messageUpdated", (msg) => {
      dispatch(updateMessage(msg));
      dispatch(applyMessageUpdate(msg));
    });

    socket.on("messagesRead", ({ by, readAt }) => {
      if (openChatId() === String(by)) dispatch(markReadBy({ by, readAt }));
    });

    socket.on("unreadCleared", ({ userId }) => dispatch(setUnread({ userId, count: 0 })));

    socket.on("typing", ({ from, isTyping }) => {
      clearTimeout(typingTimers.get(from));
      dispatch(setTyping({ userId: from, isTyping }));
      if (isTyping) {
        typingTimers.set(
          from,
          setTimeout(() => dispatch(setTyping({ userId: from, isTyping: false })), 4000),
        );
      }
    });

    socket.on("userOffline", ({ userId, lastSeen }) => {
      dispatch(setLastSeen({ userId, lastSeen }));
      dispatch(setTyping({ userId, isTyping: false }));
    });

    socket.on("userUpdated", (user) => {
      if (String(user._id) !== String(myId)) dispatch(upsertUser(user));
    });

    socket.on("userDeleted", ({ userId }) => dispatch(removeUser(userId)));

    // Tab wapas focus me aaya aur chat khuli hai — jo unread hain unhe read karo
    const onVisible = () => {
      const chatId = openChatId();
      if (document.visibilityState === "visible" && chatId) {
        socket.emit("markRead", { from: chatId });
        dispatch(setUnread({ userId: chatId, count: 0 }));
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      disconnectSocket();
      dispatch(setSocketConnected(false));
    };
  }, [myId, dispatch]);
}
