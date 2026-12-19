import { useEffect, useRef } from "react";
import { IoArrowBack, IoChevronDown, IoChevronUp, IoInformationCircleOutline, IoSearch } from "react-icons/io5";
import Avatar from "../ui/Avatar";
import IconButton from "../ui/IconButton";
import TypingDots from "./TypingDots";
import { displayName, formatLastSeen } from "../../lib/format";

// Chat ke upar: back, user info + status (online/typing/last seen), search aur info buttons
export default function ChatHeader({ user, online, typing, onBack, onInfo, search, setSearch, matchCount }) {
  const inputRef = useRef(null);
  useEffect(() => {
    if (search.open) inputRef.current?.focus();
  }, [search.open]);

  // Search mode: header me hi search bar aa jaata hai (matches newest-first; up = purana)
  if (search.open) {
    const go = (dir) =>
      matchCount && setSearch((s) => ({ ...s, index: (s.index + dir + matchCount) % matchCount }));
    return (
      <header className="shrink-0 h-16 px-2 sm:px-4 flex items-center gap-1 sm:gap-2 border-b border-line bg-surface">
        <IconButton label="Close search" onClick={() => setSearch({ open: false, q: "", index: 0 })}>
          <IoArrowBack size={20} />
        </IconButton>
        <label className="flex-1 min-w-0 flex items-center gap-2 h-10 rounded-xl bg-surface-2 px-3">
          <IoSearch className="text-muted shrink-0" aria-hidden="true" />
          <span className="sr-only">Search in conversation</span>
          <input
            ref={inputRef}
            value={search.q}
            onChange={(e) => setSearch((s) => ({ ...s, q: e.target.value, index: 0 }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") go(e.shiftKey ? -1 : 1);
              if (e.key === "Escape") setSearch({ open: false, q: "", index: 0 });
            }}
            placeholder="Search messages"
            className="flex-1 min-w-0 self-stretch bg-transparent outline-none text-sm text-fg placeholder:text-muted"
          />
          {search.q && (
            <span className="text-xs text-muted shrink-0" aria-live="polite">
              {matchCount ? `${search.index + 1}/${matchCount}` : "0 results"}
            </span>
          )}
        </label>
        <IconButton label="Older match" onClick={() => go(1)} disabled={!matchCount}>
          <IoChevronUp size={20} />
        </IconButton>
        <IconButton label="Newer match" onClick={() => go(-1)} disabled={!matchCount}>
          <IoChevronDown size={20} />
        </IconButton>
      </header>
    );
  }

  const status = typing ? null : online ? "Online" : formatLastSeen(user.lastSeen);

  return (
    <header className="shrink-0 h-16 px-2 sm:px-4 flex items-center gap-2 border-b border-line bg-surface">
      <IconButton label="Back to chats" onClick={onBack} className="lg:hidden">
        <IoArrowBack size={21} />
      </IconButton>
      <button
        type="button"
        onClick={onInfo}
        className="flex-1 min-w-0 flex items-center gap-3 rounded-xl px-1 py-1 text-left hover:bg-surface-2/60 transition"
      >
        <Avatar user={user} online={online} size="md" />
        <span className="min-w-0">
          <span className="block font-semibold text-fg truncate">{displayName(user)}</span>
          <span
            className={`block text-xs truncate ${typing ? "text-accent-text" : online ? "text-success" : "text-muted"}`}
            aria-live="polite"
          >
            {typing ? (
              <span className="inline-flex items-center gap-1.5">
                typing <TypingDots className="bg-accent-text" />
              </span>
            ) : (
              status
            )}
          </span>
        </span>
      </button>
      <IconButton label="Search in conversation" onClick={() => setSearch({ open: true, q: "", index: 0 })}>
        <IoSearch size={20} />
      </IconButton>
      <IconButton label="Contact info" onClick={onInfo} className="hidden sm:flex">
        <IoInformationCircleOutline size={22} />
      </IconButton>
    </header>
  );
}

