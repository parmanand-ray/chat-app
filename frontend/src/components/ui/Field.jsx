import { useId, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";

// Label + input + error/hint — sab forms me same look
export default function Field({ label, error, hint, type = "text", icon: Icon, className = "", ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-fg mb-1.5">
        {label}
      </label>
      <div
        className={`flex items-center gap-2 h-12 rounded-xl border bg-surface px-3.5 transition focus-within:ring-4 ${
          error
            ? "border-danger focus-within:ring-red-500/15"
            : "border-line focus-within:border-accent focus-within:ring-[var(--accent-soft)]"
        }`}
      >
        {Icon && <Icon className="text-muted shrink-0" size={18} aria-hidden="true" />}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="flex-1 min-w-0 self-stretch bg-transparent outline-none text-[15px] text-fg placeholder:text-muted/70"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="-mr-2 w-10 h-10 shrink-0 flex items-center justify-center text-muted hover:text-fg rounded-lg"
          >
            {show ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
