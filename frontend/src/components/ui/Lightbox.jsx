import { useEffect } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoDownloadOutline } from "react-icons/io5";

// Image full screen dekhne ke liye (Esc / bahar click se band)
export default function Lightbox({ src, onClose }) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [src, onClose]);

  if (!src) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 animate-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute top-4 right-4 flex gap-2">
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          aria-label="Open original"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
        >
          <IoDownloadOutline size={20} />
        </a>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
        >
          <IoClose size={22} />
        </button>
      </div>
      <img src={src} alt="Full size" className="max-w-full max-h-[88dvh] object-contain rounded-xl shadow-2xl" />
    </div>,
    document.body,
  );
}
