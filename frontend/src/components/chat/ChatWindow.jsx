import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { IoArrowDown, IoChatbubbleEllipsesOutline, IoRefresh } from "react-icons/io5";
import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import Composer from "./Composer";
import ContactInfo from "./ContactInfo";
import TypingDots from "./TypingDots";
import Lightbox from "../ui/Lightbox";
import ConfirmDialog from "../ui/ConfirmDialog";
import Spinner from "../ui/Spinner";
import Avatar from "../ui/Avatar";
import api, { errorMessage } from "../../lib/api";
import { getSocket } from "../../lib/socket";
import { displayName, formatDayLabel, isSameDay } from "../../lib/format";
import { addMessage, setError, setMessages, startLoading, updateMessage } from "../../redux/messageSlice";
import { applyMessageUpdate, applyNewMessage, setUnread } from "../../redux/userSlice";

const GROUP_GAP_MS = 5 * 60 * 1000; // 5 min ke andar same sender = ek group

// Ek khuli chat: header, messages list, composer — saare message actions yaha handle hote hain
export default function ChatWindow({ user, onBack }) {
  const dispatch = useDispatch();
  const { userData, onlineUsers, typing } = useSelector((s) => s.user);
  const { messages, loading, error } = useSelector((s) => s.message);
  const myId = userData?._id;
  const partnerId = String(user._id);
  const online = onlineUsers.includes(partnerId);
  const isTyping = Boolean(typing[partnerId]);

  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState({ open: false, q: "", index: 0 });
  const [atBottom, setAtBottom] = useState(true);

  const scrollRef = useRef(null);
  const prevCount = useRef(0);

  // Chat khulte hi messages load karo (server unread ko read mark kar deta hai)
  const loadMessages = useCallback(async () => {
    dispatch(startLoading(partnerId));
    dispatch(setUnread({ userId: partnerId, count: 0 }));
    try {
      const { data } = await api.get(`/api/message/get/${partnerId}`);
      dispatch(setMessages({ chatId: partnerId, messages: data.messages || [] }));
    } catch (err) {
      dispatch(setError({ chatId: partnerId, error: errorMessage(err, "Couldn't load messages") }));
    }
  }, [dispatch, partnerId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Scroll: naya message aaye aur user neeche hi ho (ya maine bheja ho) to neeche le jao
  const scrollToBottom = (smooth = true) => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  useLayoutEffect(() => {
    const added = messages.length - prevCount.current;
    const wasEmpty = prevCount.current === 0;
    prevCount.current = messages.length;
    if (!messages.length || search.open) return;
    const last = messages[messages.length - 1];
    if (wasEmpty) scrollToBottom(false);
    else if (added > 0 && (atBottom || String(last.sender) === String(myId))) scrollToBottom(true);
    // atBottom ko dependency me nahi daala — sirf messages badalne pe chalna chahiye
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  // Typing bubble dikhe to bhi neeche scroll (agar user neeche hi tha)
  useEffect(() => {
    if (isTyping && atBottom) scrollToBottom(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTyping]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
  };

  // Search: matching messages (naye pehle)
  const matches = useMemo(() => {
    const q = search.q.trim().toLowerCase();
    if (!search.open || !q) return [];
    return messages
      .filter((m) => !m.deletedAt && m.message?.toLowerCase().includes(q))
      .map((m) => m._id)
      .reverse();
  }, [messages, search.open, search.q]);
  const activeMatchId = matches[search.index] || null;

  // Message par jaao + thoda highlight karo (reply quote / search ke liye)
  const jumpTo = useCallback((id, flash = true) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return toast.info("Original message isn't available");
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (flash) {
      const bubble = el.querySelector("[data-bubble]");
      bubble?.classList.remove("flash");
      void bubble?.offsetWidth;
      bubble?.classList.add("flash");
    }
  }, []);

  useEffect(() => {
    if (activeMatchId) jumpTo(activeMatchId, false);
  }, [activeMatchId, jumpTo]);

  // ---- Actions ----
  const sendMessage = async ({ text, file }) => {
    const form = new FormData();
    if (text) form.append("message", text);
    if (file) form.append("image", file);
    if (replyTo) form.append("replyTo", replyTo._id);
    try {
      const { data } = await api.post(`/api/message/send/${partnerId}`, form);
      dispatch(addMessage(data.data));
      dispatch(applyNewMessage({ message: data.data, myId, isOpen: true }));
      setReplyTo(null);
      return true;
    } catch (err) {
      toast.error(errorMessage(err, "Message not sent"));
      return false;
    }
  };

  const saveEdit = async (msg, text) => {
    if (text === (msg.message || "")) {
      setEditing(null);
      return true;
    }
    try {
      const { data } = await api.patch(`/api/message/${msg._id}`, { message: text });
      dispatch(updateMessage(data.data));
      dispatch(applyMessageUpdate(data.data));
      setEditing(null);
      return true;
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't edit message"));
      return false;
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { data } = await api.delete(`/api/message/${toDelete._id}`);
      dispatch(updateMessage(data.data));
      dispatch(applyMessageUpdate(data.data));
      if (replyTo?._id === toDelete._id) setReplyTo(null);
      if (editing?._id === toDelete._id) setEditing(null);
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't delete message"));
    } finally {
      setDeleting(false);
    }
  };

  const handleAction = useCallback(
    async (type, msg, payload) => {
      const mine = String(msg.sender) === String(myId);
      if (type === "reply") {
        setEditing(null);
        setReplyTo({ ...msg, mine });
      } else if (type === "edit") {
        setReplyTo(null);
        setEditing(msg);
      } else if (type === "delete") {
        setToDelete(msg);
      } else if (type === "copy") {
        try {
          await navigator.clipboard.writeText(msg.message || "");
          toast.success("Copied");
        } catch {
          toast.error("Couldn't copy");
        }
      } else if (type === "react") {
        try {
          const { data } = await api.post(`/api/message/${msg._id}/react`, { emoji: payload });
          dispatch(updateMessage(data.data));
        } catch (err) {
          toast.error(errorMessage(err, "Couldn't react"));
        }
      }
    },
    [dispatch, myId],
  );

  // Naye chat pe jaate waqt purane chat ka typing band ho jaata hai (Composer cleanup)
  useEffect(() => {
    getSocket()?.emit("markRead", { from: partnerId });
  }, [partnerId]);

  const partnerName = displayName(user);

  return (
    <section className="flex-1 min-w-0 h-dvh flex flex-col bg-bg" aria-label={`Chat with ${partnerName}`}>
      <ChatHeader
        user={user}
        online={online}
        typing={isTyping}
        onBack={onBack}
        onInfo={() => setInfoOpen(true)}
        search={search}
        setSearch={setSearch}
        matchCount={matches.length}
      />

      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="absolute inset-0 overflow-y-auto overflow-x-hidden thin-scroll chat-pattern px-3 sm:px-6 pt-4 pb-6"
          role="log"
          aria-live="polite"
          aria-busy={loading}
        >
          {loading ? (
            <div className="h-full flex items-center justify-center text-accent-text">
              <Spinner className="w-7 h-7" label="Loading messages" />
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted">{error}</p>
              <button
                type="button"
                onClick={loadMessages}
                className="h-10 px-4 rounded-xl bg-surface border border-line text-sm font-medium text-fg inline-flex items-center gap-2 hover:bg-surface-2"
              >
                <IoRefresh /> Try again
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 px-6">
              <Avatar user={user} size="xl" />
              <p className="font-semibold text-fg text-lg">Say hi to {partnerName} 👋</p>
              <p className="text-sm text-muted max-w-xs">
                This is the very beginning of your conversation. Messages are delivered instantly.
              </p>
              <button
                type="button"
                onClick={() => sendMessage({ text: "👋 Hi!" })}
                className="mt-1 h-10 px-4 rounded-full bg-accent-soft text-accent-text text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90"
              >
                <IoChatbubbleEllipsesOutline /> Send a wave
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl">
              {messages.map((msg, i) => {
                const prev = messages[i - 1];
                const newDay = !prev || !isSameDay(prev.createdAt, msg.createdAt);
                const grouped =
                  !newDay &&
                  prev &&
                  String(prev.sender) === String(msg.sender) &&
                  new Date(msg.createdAt) - new Date(prev.createdAt) < GROUP_GAP_MS;
                return (
                  <div key={msg._id}>
                    {newDay && (
                      <div className="flex justify-center my-4">
                        <span className="px-3 py-1 rounded-full bg-surface/90 border border-line text-[11px] font-semibold text-muted shadow-sm">
                          {formatDayLabel(msg.createdAt)}
                        </span>
                      </div>
                    )}
                    <MessageBubble
                      msg={msg}
                      mine={String(msg.sender) === String(myId)}
                      myId={myId}
                      groupedWithPrev={grouped}
                      partnerName={partnerName}
                      query={search.open ? search.q.trim() : ""}
                      activeMatch={msg._id === activeMatchId}
                      onAction={handleAction}
                      onImage={setLightbox}
                      onJumpTo={jumpTo}
                    />
                  </div>
                );
              })}
              {isTyping && (
                <div className="mt-3 flex animate-in" aria-label={`${partnerName} is typing`}>
                  <div className="rounded-2xl rounded-bl-md bg-bubble-in border border-line/60 px-4 py-3 text-muted">
                    <TypingDots className="bg-muted" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upar scroll kiya ho to "neeche jao" button */}
        {!atBottom && !loading && messages.length > 0 && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            aria-label="Scroll to latest message"
            className="absolute right-4 bottom-4 w-10 h-10 rounded-full bg-surface border border-line shadow-lg text-fg flex items-center justify-center hover:bg-surface-2 animate-in"
          >
            <IoArrowDown size={18} />
          </button>
        )}
      </div>

      <Composer
        key={editing ? `edit-${editing._id}` : "new"}
        partnerId={partnerId}
        partnerName={partnerName}
        replyTo={replyTo}
        editing={editing}
        onCancelMode={() => {
          setReplyTo(null);
          setEditing(null);
        }}
        onSend={sendMessage}
        onSaveEdit={saveEdit}
      />

      <ContactInfo
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        user={user}
        online={online}
        messages={messages}
        onImage={(src) => {
          setInfoOpen(false);
          setLightbox(src);
        }}
      />
      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete message?"
        message="This message will be deleted for everyone in this chat."
        confirmText="Delete"
        danger
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </section>
  );
}
