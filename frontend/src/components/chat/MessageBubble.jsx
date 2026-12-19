import { memo, useRef, useState } from "react";
import { IoBanOutline, IoCheckmark, IoCheckmarkDone, IoEllipsisHorizontal, IoImageOutline } from "react-icons/io5";
import MessageMenu from "./MessageMenu";
import { formatTime } from "../../lib/format";
import { renderMessageText } from "../../lib/messageText";

// Reaction chips ko emoji ke hisaab se group karo: { "👍": [userIds] }
const groupReactions = (reactions = []) =>
  reactions.reduce((acc, r) => {
    (acc[r.emoji] ||= []).push(String(r.user));
    return acc;
  }, {});

// Ek chat bubble — mera (right, accent color) ya samne wale ka (left)
function MessageBubble({
  msg,
  mine,
  myId,
  groupedWithPrev,
  partnerName,
  query,
  activeMatch,
  onAction,
  onImage,
  onJumpTo,
}) {
  // Menu kis element ke paas khulega (null = band)
  const [menuAnchor, setMenuAnchor] = useState(null);
  const bubbleRef = useRef(null);
  const deleted = Boolean(msg.deletedAt);
  const reactions = groupReactions(msg.reactions);
  const myReaction = msg.reactions?.find((r) => String(r.user) === String(myId))?.emoji;

  // Long-press (mobile) / right-click (desktop) pe bhi menu khule
  const openMenu = (e) => {
    if (deleted) return;
    e?.preventDefault?.();
    setMenuAnchor(bubbleRef.current);
  };

  const reply = msg.replyTo;
  const replyAuthor = reply ? (String(reply.sender) === String(myId) ? "You" : partnerName) : "";

  return (
    <div
      id={`msg-${msg._id}`}
      className={`group flex items-end gap-1 ${mine ? "justify-end" : "justify-start"} ${
        groupedWithPrev ? "mt-0.5" : "mt-3"
      }`}
    >
      {/* Actions button: hover pe dikhta hai (touch pe hamesha halka) */}
      {mine && !deleted && (
        <button
          type="button"
          onClick={openMenu}
          aria-label="Message actions"
          className="touch-visible opacity-0 group-hover:opacity-100 focus:opacity-100 w-10 h-10 shrink-0 rounded-full text-muted hover:bg-surface-2 hover:text-fg flex items-center justify-center self-center transition"
        >
          <IoEllipsisHorizontal size={16} />
        </button>
      )}

      <div className={`flex flex-col min-w-0 max-w-[82%] sm:max-w-[70%] lg:max-w-[62%] ${mine ? "items-end" : "items-start"}`}>
        <div
          ref={bubbleRef}
          data-bubble
          onContextMenu={openMenu}
          className={`relative max-w-full min-w-0 px-3 py-2 shadow-sm break-words [overflow-wrap:anywhere] ${
            mine
              ? "bg-accent text-accent-fg rounded-2xl rounded-br-md"
              : "bg-bubble-in text-bubble-in-fg rounded-2xl rounded-bl-md border border-line/60"
          } ${groupedWithPrev ? (mine ? "rounded-tr-md" : "rounded-tl-md") : ""} ${
            activeMatch ? "ring-2 ring-amber-400" : ""
          }`}
        >
          {deleted ? (
            <p className={`flex items-center gap-1.5 text-sm italic ${mine ? "text-white/75" : "text-muted"}`}>
              <IoBanOutline size={15} /> {mine ? "You deleted this message" : "This message was deleted"}
            </p>
          ) : (
            <>
              {/* Reply quote — click karne pe original message pe le jaata hai */}
              {reply && (
                <button
                  type="button"
                  onClick={() => onJumpTo(reply._id)}
                  className={`mb-1.5 block w-full min-w-0 max-w-full overflow-hidden text-left rounded-lg border-l-[3px] px-2.5 py-1.5 text-xs ${
                    mine ? "bg-white/15 border-white/70" : "bg-surface-2 border-accent"
                  }`}
                >
                  <span className={`block font-semibold ${mine ? "text-white" : "text-accent-text"}`}>{replyAuthor}</span>
                  <span className={`block truncate ${mine ? "text-white/80" : "text-muted"}`}>
                    {reply.deletedAt ? (
                      <i>Message deleted</i>
                    ) : reply.message ? (
                      reply.message
                    ) : reply.image ? (
                      <span className="inline-flex items-center gap-1">
                        <IoImageOutline /> Photo
                      </span>
                    ) : null}
                  </span>
                </button>
              )}

              {msg.image && (
                <button
                  type="button"
                  onClick={() => onImage(msg.image)}
                  className="block -mx-1 -mt-0.5 mb-1 overflow-hidden rounded-xl"
                  aria-label="Open image"
                >
                  <img
                    src={msg.image}
                    alt="Shared"
                    loading="lazy"
                    className="w-[220px] sm:w-[260px] max-w-full max-h-80 object-cover bg-black/10"
                  />
                </button>
              )}

              {msg.message && (
                <p className="text-[14.5px] leading-[1.45] whitespace-pre-wrap">{renderMessageText(msg.message, query)}</p>
              )}
            </>
          )}

          {/* Time + edited + ticks */}
          <div
            className={`flex items-center justify-end gap-1 mt-0.5 text-[10.5px] leading-none select-none ${
              mine ? "text-white/70" : "text-muted"
            }`}
          >
            {msg.editedAt && !deleted && <span>edited</span>}
            <time dateTime={msg.createdAt}>{formatTime(msg.createdAt)}</time>
            {mine && !deleted && (
              <span aria-label={msg.isRead ? "Read" : "Sent"} title={msg.isRead ? "Read" : "Sent"}>
                {msg.isRead ? (
                  <IoCheckmarkDone size={15} className="text-sky-200" />
                ) : (
                  <IoCheckmark size={14} />
                )}
              </span>
            )}
          </div>
        </div>

        {/* Reaction chips */}
        {!deleted && Object.keys(reactions).length > 0 && (
          <div className={`flex flex-wrap gap-1 -mt-1.5 relative z-[1] ${mine ? "mr-2 justify-end" : "ml-2"}`}>
            {Object.entries(reactions).map(([emoji, users]) => {
              const reacted = users.includes(String(myId));
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onAction("react", msg, emoji)}
                  aria-label={`${emoji} ${users.length}${reacted ? ", you reacted" : ""}`}
                  aria-pressed={reacted}
                  className={`relative h-7 px-2 rounded-full text-xs flex items-center gap-1 border shadow-sm transition before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[''] ${
                    reacted
                      ? "bg-accent-soft border-accent/40 text-accent-text"
                      : "bg-surface border-line text-fg"
                  }`}
                >
                  <span>{emoji}</span>
                  {users.length > 1 && <span className="font-semibold">{users.length}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!mine && !deleted && (
        <button
          type="button"
          onClick={openMenu}
          aria-label="Message actions"
          className="touch-visible opacity-0 group-hover:opacity-100 focus:opacity-100 w-10 h-10 shrink-0 rounded-full text-muted hover:bg-surface-2 hover:text-fg flex items-center justify-center self-center transition"
        >
          <IoEllipsisHorizontal size={16} />
        </button>
      )}

      {menuAnchor && (
        <MessageMenu
          anchor={menuAnchor}
          mine={mine}
          canEdit={Boolean(msg.message || msg.image)}
          myReaction={myReaction}
          onClose={() => setMenuAnchor(null)}
          onAction={(type, payload) => {
            setMenuAnchor(null);
            onAction(type, msg, payload);
          }}
        />
      )}
    </div>
  );
}

export default memo(MessageBubble);
