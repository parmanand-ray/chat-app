import { useState } from "react";
import { displayName } from "../../lib/format";

// Naam se initials + ek fixed color (har user ka color same rahe isliye id se hash)
const COLORS = [
  "from-indigo-500 to-violet-500",
  "from-sky-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-fuchsia-500 to-purple-500",
];

const hash = (str = "") => [...str].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);

const SIZES = {
  xs: "w-7 h-7 text-[11px]",
  sm: "w-9 h-9 text-xs",
  md: "w-11 h-11 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-24 h-24 text-2xl",
  "2xl": "w-28 h-28 text-3xl",
};

const DOT = { xs: "w-2.5 h-2.5", sm: "w-3 h-3", md: "w-3.5 h-3.5", lg: "w-4 h-4", xl: "w-5 h-5", "2xl": "w-5 h-5" };

export default function Avatar({ user, src, size = "md", online = false, className = "" }) {
  const [broken, setBroken] = useState(false);
  const image = src ?? user?.image;
  const name = displayName(user);
  const initials = name
    .split(/[\s._]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  const color = COLORS[hash(String(user?._id || name)) % COLORS.length];

  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      {image && !broken ? (
        <img
          src={image}
          alt={name}
          onError={() => setBroken(true)}
          className={`${SIZES[size]} rounded-full object-cover bg-surface-3`}
        />
      ) : (
        <span
          role="img"
          aria-label={name}
          className={`${SIZES[size]} rounded-full bg-gradient-to-br ${color} text-white font-semibold flex items-center justify-center select-none`}
        >
          {initials || "?"}
        </span>
      )}
      {online && (
        <span
          className={`absolute bottom-0 right-0 ${DOT[size]} rounded-full bg-emerald-500 ring-2 ring-surface`}
          aria-label="Online"
        />
      )}
    </span>
  );
}
