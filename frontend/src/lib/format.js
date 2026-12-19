// Date/time formatting helpers — sidebar, bubbles aur "last seen" ke liye

const sameDay = (a, b) => a.toDateString() === b.toDateString();

export const formatTime = (date) =>
  date ? new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

// Sidebar: aaj ka hai to time, kal ka "Yesterday", warna date
export const formatListTime = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  if (sameDay(d, now)) return formatTime(d);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return "Yesterday";
  const diffDays = (now - d) / 86400000;
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { day: "2-digit", month: "short" });
};

// Chat ke beech date separator: Today / Yesterday / Mon, 12 Dec 2026
export const formatDayLabel = (date) => {
  const d = new Date(date);
  const now = new Date();
  if (sameDay(d, now)) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return "Yesterday";
  return d.toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
};

export const isSameDay = (a, b) => sameDay(new Date(a), new Date(b));

// "last seen 5 min ago" type text
export const formatLastSeen = (date) => {
  if (!date) return "Offline";
  const d = new Date(date);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Last seen just now";
  if (mins < 60) return `Last seen ${mins} min ago`;
  if (sameDay(d, new Date())) return `Last seen today at ${formatTime(d)}`;
  return `Last seen ${formatListTime(d)}${mins < 7 * 1440 ? ` at ${formatTime(d)}` : ""}`;
};

export const displayName = (user) => user?.name?.trim() || user?.username || "Unknown";
