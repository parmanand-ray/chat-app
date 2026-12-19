// Talko ka logo — gradient chat bubble + naam
export function LogoMark({ size = 36, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="talko-g" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6E6AF0" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#talko-g)" />
      <path
        d="M16 24c0-4.4 3.6-8 8-8h16c4.4 0 8 3.6 8 8v10c0 4.4-3.6 8-8 8h-7l-7.4 5.6c-.7.5-1.6 0-1.6-.8V42c-4.4 0-8-3.6-8-8V24Z"
        fill="#fff"
      />
      <circle cx="25" cy="29" r="2.6" fill="#4F46E5" />
      <circle cx="32" cy="29" r="2.6" fill="#4F46E5" />
      <circle cx="39" cy="29" r="2.6" fill="#4F46E5" />
    </svg>
  );
}

export default function Logo({ size = 36, showText = true, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {showText && <span className="text-xl font-bold tracking-tight text-fg">Talko</span>}
    </div>
  );
}
