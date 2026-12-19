import { IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import { useTheme } from "../../lib/useTheme";

// Dark/Light switch button
export default function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={`w-10 h-10 rounded-full flex items-center justify-center text-muted hover:text-fg hover:bg-surface-2 transition ${className}`}
    >
      {isDark ? <IoSunnyOutline size={20} /> : <IoMoonOutline size={19} />}
    </button>
  );
}
