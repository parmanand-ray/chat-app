import { memo } from "react";
import Avatar from "../ui/Avatar";
import { displayName, formatListTime } from "../../lib/format";
import { messagePreview } from "../../lib/messageText";
import { IoCheckmarkDone } from "react-icons/io5";

// Sidebar ki ek row: avatar, naam, last message, time, unread badge
function ChatListItem({ user, myId, online, typing, selected, onSelect }) {
  const unread = Number(user.unreadCount || 0);
  const last = user.lastMessage;
  const mineRead = last && !last.deletedAt && String(last.sender) === String(myId) && last.isRead;

  return (
    <button
      type="button"
      onClick={() => onSelect(user)}
      aria-current={selected ? "true" : undefined}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition ${
        selected ? "bg-accent-soft" : "hover:bg-surface-2"
      }`}
    >
      <Avatar user={user} online={online} size="md" />
      <span className="flex-1 min-w-0">
        <span className="flex items-center justify-between gap-2">
          <span className={`truncate text-[15px] ${unread ? "font-semibold text-fg" : "font-medium text-fg"}`}>
            {displayName(user)}
          </span>
          {user.lastMessageAt && (
            <span className={`shrink-0 text-[11px] ${unread ? "text-accent-text font-semibold" : "text-muted"}`}>
              {formatListTime(user.lastMessageAt)}
            </span>
          )}
        </span>
        <span className="flex items-center justify-between gap-2 mt-0.5">
          <span className={`truncate text-[13px] flex items-center gap-1 ${typing ? "text-accent-text font-medium" : unread ? "text-fg" : "text-muted"}`}>
            {typing ? (
              "typing…"
            ) : last ? (
              <>
                {mineRead && <IoCheckmarkDone className="shrink-0 text-accent-text" aria-label="Read" />}
                <span className={`truncate ${last.deletedAt ? "italic" : ""}`}>{messagePreview(last, myId)}</span>
              </>
            ) : (
              <span className="truncate">{user.bio || `@${user.username}`}</span>
            )}
          </span>
          {unread > 0 && (
            <span
              className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-accent text-accent-fg text-[11px] font-bold flex items-center justify-center"
              aria-label={`${unread} unread messages`}
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export default memo(ChatListItem);
