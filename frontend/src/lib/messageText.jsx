// Message text ko render karo: links clickable + search match highlight
const URL_RE = /(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?])/g;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const highlight = (text, query, keyPrefix) => {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${escapeRe(query)})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={`${keyPrefix}-${i}`} className="rounded bg-amber-300 text-black px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
};

export const renderMessageText = (text, query = "") =>
  text.split(URL_RE).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 break-all"
      >
        {highlight(part, query, i)}
      </a>
    ) : (
      <span key={i}>{highlight(part, query, i)}</span>
    ),
  );

// Sidebar / reply preview ke liye chhota text
export const messagePreview = (msg, myId) => {
  if (!msg) return "";
  if (msg.deletedAt) return "Message deleted";
  const mine = myId && String(msg.sender) === String(myId);
  const body = msg.message ? msg.message : msg.image ? "Photo" : "";
  return `${mine ? "You: " : ""}${msg.image ? "📷 " : ""}${body}`;
};
