// Gol icon button — label zaroori hai (screen readers ke liye)
export default function IconButton({ label, children, className = "", active = false, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed ${
        active ? "bg-accent-soft text-accent-text" : "text-muted hover:text-fg hover:bg-surface-2"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
