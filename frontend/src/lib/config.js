// Backend ka URL — env se aata hai, warna dev/prod ke default
// (VITE_SERVER_URL="" diya to same-origin, jab backend hi frontend serve kare)
const envUrl = import.meta.env.VITE_SERVER_URL;

export const serverUrl = (
  envUrl ?? (import.meta.env.DEV ? "http://localhost:3000" : "https://chat-app-8qz5.onrender.com")
).replace(/\/$/, "");

export const MAX_MESSAGE_LENGTH = 2000;
export const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
