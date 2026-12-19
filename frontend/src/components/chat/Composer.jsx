import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  IoAttach,
  IoClose,
  IoCreateOutline,
  IoArrowUndoOutline,
  IoHappyOutline,
  IoSend,
  IoCheckmark,
} from "react-icons/io5";
import IconButton from "../ui/IconButton";
import Spinner from "../ui/Spinner";
import { getSocket } from "../../lib/socket";
import { MAX_MESSAGE_LENGTH } from "../../lib/config";
import { useTheme } from "../../lib/useTheme";

// Emoji picker bhaari library hai — tabhi load karo jab user pehli baar kholega
const EmojiPicker = lazy(() => import("emoji-picker-react"));

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Neeche wala input box: text, emoji, image, reply/edit mode, typing indicator emit
export default function Composer({ partnerId, partnerName, replyTo, editing, onCancelMode, onSend, onSaveEdit }) {
  const { features } = useSelector((s) => s.user);
  const { theme } = useTheme();
  // Edit mode me purana text pehle se bhara hota hai (ChatWindow key badalke remount karta hai)
  const [text, setText] = useState(editing?.message || "");
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const emojiRef = useRef(null);
  const typingRef = useRef({ active: false, timer: null });

  // Image preview ke liye temporary URL (cleanup zaroori, warna memory leak)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  // Reply/edit mode shuru hote hi input pe focus
  useEffect(() => {
    textareaRef.current?.focus();
  }, [editing, replyTo]);

  // Textarea apne content ke hisaab se badhe (max ~5 lines)
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  // Typing indicator: type karte hi "typing" bhejo, 2s ruk gaye to "stop"
  const stopTyping = () => {
    const t = typingRef.current;
    clearTimeout(t.timer);
    if (t.active) getSocket()?.emit("typing", { to: partnerId, isTyping: false });
    t.active = false;
  };
  const pingTyping = () => {
    const t = typingRef.current;
    if (!t.active) {
      getSocket()?.emit("typing", { to: partnerId, isTyping: true });
      t.active = true;
    }
    clearTimeout(t.timer);
    t.timer = setTimeout(stopTyping, 2000);
  };
  // Chat badalne / band hone pe typing band karo
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => stopTyping, [partnerId]);

  // Emoji picker ke bahar click = band
  useEffect(() => {
    if (!emojiOpen) return;
    const close = (e) => !emojiRef.current?.contains(e.target) && setEmojiOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [emojiOpen]);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!ALLOWED.includes(f.type)) return toast.error("Only JPG, PNG, WEBP or GIF images");
    if (f.size > features.maxImageMb * 1024 * 1024) return toast.error(`Image must be under ${features.maxImageMb}MB`);
    setFile(f);
  };

  const trimmed = text.trim();
  const tooLong = text.length > MAX_MESSAGE_LENGTH;
  const canSend = !sending && !tooLong && (editing ? trimmed || editing.image : trimmed || file);

  const submit = async (e) => {
    e?.preventDefault();
    if (!canSend) return;
    setSending(true);
    stopTyping();
    try {
      const ok = editing ? await onSaveEdit(editing, trimmed) : await onSend({ text: trimmed, file });
      if (ok) {
        setText("");
        setFile(null);
        setEmojiOpen(false);
      }
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const onKeyDown = (e) => {
    // Enter = send, Shift+Enter = nayi line
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
    if (e.key === "Escape" && (replyTo || editing)) {
      onCancelMode();
      if (editing) setText("");
    }
  };

  const insertEmoji = (emoji) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const modeBanner = editing ? (
    <ModeBanner icon={IoCreateOutline} title="Editing message" body={editing.message || "Photo"} />
  ) : replyTo ? (
    <ModeBanner
      icon={IoArrowUndoOutline}
      title={`Replying to ${replyTo.mine ? "yourself" : partnerName}`}
      body={replyTo.message || (replyTo.image ? "📷 Photo" : "")}
    />
  ) : null;

  return (
    <div className="shrink-0 border-t border-line bg-surface px-2 sm:px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      {(modeBanner || preview) && (
        <div className="flex items-start gap-2 px-1 pb-2">
          <div className="flex-1 min-w-0 space-y-2">
            {modeBanner}
            {preview && (
              <div className="relative w-fit">
                <img src={preview} alt="Selected" className="w-20 h-20 rounded-xl object-cover border border-line" />
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label="Remove image"
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-fg text-bg flex items-center justify-center shadow"
                >
                  <IoClose size={14} />
                </button>
              </div>
            )}
          </div>
          {modeBanner && (
            <IconButton
              label={editing ? "Cancel editing" : "Cancel reply"}
              onClick={() => {
                onCancelMode();
                if (editing) setText("");
              }}
              className="!w-8 !h-8"
            >
              <IoClose size={18} />
            </IconButton>
          )}
        </div>
      )}

      <form onSubmit={submit} className="flex items-end gap-1 sm:gap-2">
        <div className="relative" ref={emojiRef}>
          <IconButton label="Emoji" active={emojiOpen} onClick={() => setEmojiOpen((o) => !o)}>
            <IoHappyOutline size={22} />
          </IconButton>
          {emojiOpen && (
            <div className="absolute bottom-full left-0 mb-2 z-40 animate-in">
              <Suspense
                fallback={
                  <div className="w-[300px] h-[360px] rounded-2xl bg-surface border border-line flex items-center justify-center">
                    <Spinner className="w-6 h-6 text-accent-text" />
                  </div>
                }
              >
                <EmojiPicker
                  theme={theme}
                  emojiStyle="native"
                  width={Math.min(320, window.innerWidth - 24)}
                  height={380}
                  lazyLoadEmojis
                  previewConfig={{ showPreview: false }}
                  onEmojiClick={(data) => insertEmoji(data.emoji)}
                />
              </Suspense>
            </div>
          )}
        </div>

        {!editing && (
          <>
            <IconButton
              label={features.imageUpload ? "Attach image" : "Image sharing isn't set up on this server"}
              onClick={() => fileRef.current?.click()}
              disabled={!features.imageUpload}
            >
              <IoAttach size={23} className="rotate-45" />
            </IconButton>
            <input ref={fileRef} type="file" accept={ALLOWED.join(",")} hidden onChange={pickFile} />
          </>
        )}

        <div className="flex-1 min-w-0 rounded-2xl bg-surface-2 border border-transparent focus-within:border-accent focus-within:bg-surface transition px-3.5 py-2">
          <label htmlFor="composer" className="sr-only">
            Message
          </label>
          <textarea
            id="composer"
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (!editing) pingTyping();
            }}
            onKeyDown={onKeyDown}
            placeholder={editing ? "Edit your message" : "Type a message"}
            className="block w-full resize-none bg-transparent outline-none text-[15px] leading-6 text-fg placeholder:text-muted max-h-[140px] thin-scroll"
          />
          {text.length > MAX_MESSAGE_LENGTH - 200 && (
            <p className={`text-[11px] text-right ${tooLong ? "text-danger" : "text-muted"}`}>
              {text.length}/{MAX_MESSAGE_LENGTH}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSend}
          aria-label={editing ? "Save edit" : "Send message"}
          className="w-11 h-11 shrink-0 rounded-full bg-accent text-accent-fg flex items-center justify-center shadow-md shadow-indigo-500/25 transition hover:bg-accent-hover active:scale-95 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
        >
          {sending ? <Spinner className="w-4 h-4" /> : editing ? <IoCheckmark size={22} /> : <IoSend size={19} className="ml-0.5" />}
        </button>
      </form>
    </div>
  );
}

function ModeBanner({ icon: Icon, title, body }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-surface-2 border-l-[3px] border-accent px-3 py-2 min-w-0">
      <Icon className="text-accent-text shrink-0" size={18} />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-accent-text">{title}</p>
        <p className="text-xs text-muted truncate">{body}</p>
      </div>
    </div>
  );
}
