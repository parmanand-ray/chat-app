import { useSyncExternalStore } from "react";

const KEY = "talko-theme";
const listeners = new Set();

// Theme ka source of truth = <html class="dark">. Ek chhota store taaki
// saare components (sidebar, profile, auth pages) ek saath update hon.
const getTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export const setTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode me localStorage fail ho sakta hai — ignore */
  }
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  // Dusre tab me theme badla to yaha bhi badlo
  const onStorage = (e) => {
    if (e.key === KEY && e.newValue) setTheme(e.newValue);
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
};

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getTheme);
  return { theme, setTheme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
};
