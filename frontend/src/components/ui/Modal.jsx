import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";

// Reusable modal: Esc se band, backdrop click se band, focus andar rehta hai
export default function Modal({ open, onClose, title, children, size = "max-w-md" }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    // Modal khulte hi pehle focusable element pe focus
    setTimeout(() => {
      panelRef.current?.querySelector("input, textarea, select, button:not([data-close])")?.focus();
    }, 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`animate-in w-full ${size} bg-surface text-fg border border-line rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90dvh] overflow-y-auto thin-scroll`}
      >
        {title && (
          <div className="flex items-center justify-between px-5 pt-5 pb-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button
              type="button"
              data-close
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full flex items-center justify-center text-muted hover:bg-surface-2"
            >
              <IoClose size={20} />
            </button>
          </div>
        )}
        <div className="px-5 pb-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
