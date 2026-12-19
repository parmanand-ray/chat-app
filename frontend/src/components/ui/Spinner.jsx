// Chhota loading spinner
export default function Spinner({ className = "w-5 h-5", label = "Loading" }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
    />
  );
}
