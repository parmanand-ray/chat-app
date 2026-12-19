import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  IoChatbubblesOutline,
  IoLogOutOutline,
  IoPersonCircleOutline,
  IoSearch,
  IoShieldCheckmarkOutline,
  IoClose,
} from "react-icons/io5";
import Logo from "../ui/Logo";
import Avatar from "../ui/Avatar";
import ThemeToggle from "../ui/ThemeToggle";
import ConfirmDialog from "../ui/ConfirmDialog";
import ChatListItem from "./ChatListItem";
import useLogout from "../../hooks/useLogout";
import { displayName } from "../../lib/format";

// Users list load hone tak skeleton rows
function SkeletonList() {
  return (
    <div className="space-y-1 px-1" aria-hidden="true">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <div className="w-11 h-11 rounded-full bg-surface-2 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/2 rounded bg-surface-2 animate-pulse" />
            <div className="h-3 w-3/4 rounded bg-surface-2 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Profile avatar pe click karne pe chhota menu
function UserMenu({ userData, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-fg hover:bg-surface-2 transition";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="rounded-full p-0.5 hover:ring-4 hover:ring-[var(--accent-soft)] transition"
      >
        <Avatar user={userData} size="sm" />
      </button>
      {open && (
        <div
          role="menu"
          className="animate-in absolute right-0 top-full mt-2 w-60 z-30 rounded-2xl border border-line bg-surface p-1.5 shadow-xl"
        >
          <div className="px-3 py-2.5 border-b border-line mb-1">
            <p className="text-sm font-semibold text-fg truncate">{displayName(userData)}</p>
            <p className="text-xs text-muted truncate">@{userData?.username}</p>
          </div>
          <button role="menuitem" type="button" className={item} onClick={() => navigate("/profile")}>
            <IoPersonCircleOutline size={18} className="text-muted" /> Profile & settings
          </button>
          {userData?.role === "admin" && (
            <button role="menuitem" type="button" className={item} onClick={() => navigate("/admin")}>
              <IoShieldCheckmarkOutline size={18} className="text-muted" /> Admin panel
            </button>
          )}
          <button
            role="menuitem"
            type="button"
            className={`${item} !text-danger`}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <IoLogOutOutline size={18} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ className = "", onSelect }) {
  const { userData, allUsers, selectedUserId, onlineUsers, typing, socketConnected } = useSelector(
    (s) => s.user,
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "unread"
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { logout, loggingOut } = useLogout();

  // Thodi der connect na ho tabhi "Connecting" dikhao (har chhote blip pe nahi)
  const [offlineLong, setOfflineLong] = useState(false);
  useEffect(() => {
    if (socketConnected) return;
    const t = setTimeout(() => setOfflineLong(true), 2500);
    return () => {
      clearTimeout(t);
      setOfflineLong(false);
    };
  }, [socketConnected]);
  const showOffline = offlineLong && !socketConnected;

  const onlineSet = useMemo(() => new Set(onlineUsers), [onlineUsers]);
  const users = useMemo(() => allUsers || [], [allUsers]);
  const unreadTotal = users.filter((u) => u.unreadCount > 0).length;

  // Search + filter lagao, phir "Chats" (jinse baat hui) aur "People" (baaki) me baanto
  const { chats, people } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      if (filter === "unread" && !u.unreadCount) return false;
      if (!q) return true;
      return displayName(u).toLowerCase().includes(q) || u.username?.toLowerCase().includes(q);
    });
    return { chats: list.filter((u) => u.lastMessageAt), people: list.filter((u) => !u.lastMessageAt) };
  }, [users, search, filter]);

  const onlineNow = useMemo(() => users.filter((u) => onlineSet.has(String(u._id))), [users, onlineSet]);

  const renderItem = (u) => (
    <li key={u._id}>
      <ChatListItem
        user={u}
        myId={userData?._id}
        online={onlineSet.has(String(u._id))}
        typing={Boolean(typing[u._id])}
        selected={String(u._id) === selectedUserId}
        onSelect={onSelect}
      />
    </li>
  );

  const nothingFound = allUsers && chats.length === 0 && people.length === 0;

  return (
    <aside
      className={`h-dvh w-full lg:w-[360px] xl:w-[400px] shrink-0 flex-col bg-surface border-r border-line ${className}`}
      aria-label="Conversations"
    >
      {/* Header */}
      <div className="shrink-0 px-4 pt-4 pb-3 flex items-center justify-between">
        <Logo size={34} />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <UserMenu userData={userData} onLogout={() => setConfirmLogout(true)} />
        </div>
      </div>

      {showOffline && (
        <div role="status" className="mx-4 mb-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs px-3 py-2">
          Connecting to live updates…
        </div>
      )}

      {/* Search */}
      <div className="shrink-0 px-4">
        <label className="flex items-center gap-2 h-11 rounded-xl bg-surface-2 px-3 border border-transparent focus-within:border-accent focus-within:bg-surface transition">
          <IoSearch className="text-muted shrink-0" size={18} aria-hidden="true" />
          <span className="sr-only">Search people</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people"
            className="flex-1 min-w-0 self-stretch bg-transparent outline-none text-sm text-fg placeholder:text-muted"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="-mr-2 w-10 h-10 flex items-center justify-center text-muted hover:text-fg">
              <IoClose size={18} />
            </button>
          )}
        </label>

        {/* Filter chips */}
        <div className="flex gap-2 mt-3" role="tablist" aria-label="Filter chats">
          {[
            ["all", "All"],
            ["unread", unreadTotal ? `Unread (${unreadTotal})` : "Unread"],
          ].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={filter === key}
              type="button"
              onClick={() => setFilter(key)}
              className={`h-10 px-4 rounded-full text-xs font-semibold transition ${
                filter === key ? "bg-accent text-accent-fg" : "bg-surface-2 text-muted hover:text-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Online now row */}
      {onlineNow.length > 0 && !search && filter === "all" && (
        <div className="shrink-0 mt-4">
          <p className="px-4 text-[11px] font-semibold uppercase tracking-wider text-muted">Online now</p>
          <ul className="flex gap-3 overflow-x-auto no-scrollbar px-4 pt-2 pb-1">
            {onlineNow.map((u) => (
              <li key={u._id}>
                <button
                  type="button"
                  onClick={() => onSelect(u)}
                  className="w-14 flex flex-col items-center gap-1 rounded-xl"
                  aria-label={`Chat with ${displayName(u)}`}
                >
                  <Avatar user={u} size="lg" online />
                  <span className="text-[11px] text-fg truncate w-full text-center">
                    {displayName(u).split(" ")[0]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* List — sirf ye part scroll hota hai */}
      <nav className="flex-1 min-h-0 overflow-y-auto thin-scroll px-2 pt-3 pb-4">
        {!allUsers ? (
          <SkeletonList />
        ) : users.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-8 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-accent-soft text-accent-text flex items-center justify-center">
              <IoChatbubblesOutline size={26} />
            </div>
            <p className="font-semibold text-fg">It's quiet here</p>
            <p className="text-sm text-muted">
              No one else has joined yet. Share Talko with a friend — they'll show up here.
            </p>
          </div>
        ) : nothingFound ? (
          <p className="text-center text-sm text-muted px-6 py-10">
            {filter === "unread" && !search ? "You're all caught up 🎉" : `No one matches “${search}”.`}
          </p>
        ) : (
          <>
            {chats.length > 0 && (
              <section aria-label="Chats">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Chats</p>
                <ul className="space-y-0.5">{chats.map(renderItem)}</ul>
              </section>
            )}
            {people.length > 0 && (
              <section aria-label="People" className={chats.length ? "mt-4" : ""}>
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Start a new chat
                </p>
                <ul className="space-y-0.5">{people.map(renderItem)}</ul>
              </section>
            )}
          </>
        )}
      </nav>

      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        message="You'll need to log in again to see your messages."
        confirmText="Log out"
        danger
        loading={loggingOut}
        onConfirm={logout}
        onClose={() => setConfirmLogout(false)}
      />
    </aside>
  );
}
