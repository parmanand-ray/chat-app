// "typing..." wale 3 dots
export default function TypingDots({ className = "bg-current" }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
      <span className={`typing-dot w-1.5 h-1.5 rounded-full ${className}`} />
      <span className={`typing-dot w-1.5 h-1.5 rounded-full ${className}`} />
      <span className={`typing-dot w-1.5 h-1.5 rounded-full ${className}`} />
    </span>
  );
}
