import { IoCheckmarkDone, IoHappyOutline, IoLockClosedOutline, IoSearch } from "react-icons/io5";
import { LogoMark } from "../ui/Logo";

// Koi chat select nahi hai (desktop) — welcome screen
export default function EmptyChat({ name }) {
  const tips = [
    { icon: IoSearch, text: "Search inside any chat" },
    { icon: IoHappyOutline, text: "Hover a message to react or reply" },
    { icon: IoCheckmarkDone, text: "Blue ticks mean it's been read" },
  ];
  return (
    <div className="flex-1 h-dvh chat-pattern flex items-center justify-center p-8">
      <div className="max-w-md text-center animate-in">
        <LogoMark size={72} className="mx-auto drop-shadow-xl" />
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-fg">
          Welcome{name ? `, ${name}` : ""} 👋
        </h1>
        <p className="mt-2 text-muted">Pick a conversation on the left, or start a new chat with someone.</p>
        <ul className="mt-8 grid gap-2 text-left">
          {tips.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-surface/80 border border-line px-4 py-3 text-sm text-fg">
              <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center">
                <Icon size={17} />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xs text-muted inline-flex items-center gap-1.5">
          <IoLockClosedOutline /> Your session is protected with secure cookies
        </p>
      </div>
    </div>
  );
}
