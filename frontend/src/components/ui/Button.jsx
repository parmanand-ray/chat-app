import Spinner from "./Spinner";

// Primary / secondary / danger button with loading state
const VARIANTS = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover shadow-sm shadow-indigo-500/20",
  secondary: "bg-surface-2 text-fg hover:bg-surface-3 border border-line",
  ghost: "text-fg hover:bg-surface-2",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({ variant = "primary", loading = false, className = "", children, ...props }) {
  return (
    <button
      className={`h-12 px-5 rounded-xl text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner className="w-4 h-4" />}
      {children}
    </button>
  );
}
