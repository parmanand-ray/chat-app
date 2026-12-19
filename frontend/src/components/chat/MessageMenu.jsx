import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowUndoOutline, IoCopyOutline, IoCreateOutline, IoTrashOutline } from "react-icons/io5";
import { REACTIONS } from "../../lib/config";

// Message ka action menu (reactions + reply/copy/edit/delete).
// Portal me render hota hai taaki scroll container me cut na ho; jagah na ho to upar khulta hai.
export default function MessageMenu({ anchor, mine, canEdit, myReaction, onAction, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ top: -9999, left: -9999 });

  useLayoutEffect(() => {
    if (!anchor || !ref.current) return;
    const a = anchor.getBoundingClientRect();
    const m = ref.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let top = a.bottom + 6;
    if (top + m.height > vh - 8) top = Math.max(8, a.top - m.height - 6);
    let left = mine ? a.right - m.width : a.left;
    left = Math.min(Math.max(8, left), vw - m.width - 8);
    setPos({ top, left });
  }, [anchor, mine]);

  useEffect(() => {
    const onDown = (e) => !ref.current?.contains(e.target) && onClose();
    const onKey = (e) => e.key === "Escape" && onClose();
    // Scroll/resize pe menu band — warna galat jagah latka rehta
    const onScroll = () => onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onScroll);
    document.addEventListener("scroll", onScroll, true);
    ref.current?.querySelector("button")?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [onClose]);

  const item = "w-full min-h-10 flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-fg hover:bg-surface-2 transition";

  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label="Message actions"
      style={{ top: pos.top, left: pos.left }}
      className="fixed z-50 w-64 max-w-[calc(100vw-16px)] rounded-2xl border border-line bg-surface p-1.5 shadow-2xl animate-in"
    >
      {/* Reactions row */}
      <div className="flex justify-between px-1 pb-1.5 mb-1 border-b border-line">
        {REACTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            role="menuitem"
            aria-label={`React ${emoji}`}
            onClick={() => onAction("react", emoji)}
            className={`w-10 h-10 rounded-full text-lg flex items-center justify-center transition hover:scale-125 hover:bg-surface-2 ${
              myReaction === emoji ? "bg-accent-soft" : ""
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>
      <button type="button" role="menuitem" className={item} onClick={() => onAction("reply")}>
        <IoArrowUndoOutline size={17} className="text-muted" /> Reply
      </button>
      <button type="button" role="menuitem" className={item} onClick={() => onAction("copy")}>
        <IoCopyOutline size={17} className="text-muted" /> Copy text
      </button>
      {mine && canEdit && (
        <button type="button" role="menuitem" className={item} onClick={() => onAction("edit")}>
          <IoCreateOutline size={17} className="text-muted" /> Edit
        </button>
      )}
      {mine && (
        <button type="button" role="menuitem" className={`${item} !text-danger`} onClick={() => onAction("delete")}>
          <IoTrashOutline size={17} /> Delete for everyone
        </button>
      )}
    </div>,
    document.body,
  );
}
