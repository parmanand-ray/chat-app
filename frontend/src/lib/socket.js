import { io } from "socket.io-client";
import { serverUrl } from "./config";

// Socket instance Redux me nahi rakhte (non-serializable hota hai) — yaha module level pe
let socket = null;

export const connectSocket = () => {
  if (socket) return socket;
  // withCredentials = auth cookie socket handshake me jaayegi, server wahi se user pehchanta hai
  socket = io(serverUrl || undefined, { withCredentials: true });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};
