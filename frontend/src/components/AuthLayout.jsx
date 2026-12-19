import { IoCheckmarkDone, IoFlashOutline, IoHappyOutline, IoShieldCheckmarkOutline } from "react-icons/io5";
import Logo from "./ui/Logo";
import ThemeToggle from "./ui/ThemeToggle";

// Login/Signup ka shared layout: left me brand panel (desktop), right me form
const FEATURES = [
  { icon: IoFlashOutline, text: "Instant messages over WebSockets" },
  { icon: IoCheckmarkDone, text: "Typing indicators & read receipts" },
  { icon: IoHappyOutline, text: "Replies, reactions & message editing" },
  { icon: IoShieldCheckmarkOutline, text: "Secure, cookie-based sessions" },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.05fr_1fr] bg-bg">
      {/* Brand panel — sirf bade screens pe */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 text-white">
        <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-80 h-80 rounded-full bg-fuchsia-400/20 blur-3xl" />

        <div className="relative flex items-center gap-2.5">
          <Logo showText={false} size={40} />
          <span className="text-2xl font-bold tracking-tight">Talko</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Conversations that feel instant.
          </h2>
          <p className="mt-4 text-indigo-100/90 text-lg">
            Chat with friends in real time — see who's online, who's typing and when your message is read.
          </p>

          {/* Chhota sa chat preview illustration */}
          <div className="mt-10 space-y-3" aria-hidden="true">
            <div className="w-fit max-w-[80%] rounded-2xl rounded-bl-md bg-white/15 backdrop-blur px-4 py-2.5 text-sm">
              Hey! Did you see the new Talko update? 👀
            </div>
            <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-white text-indigo-700 px-4 py-2.5 text-sm font-medium">
              Yes! Reactions and replies are 🔥
              <span className="ml-2 text-[11px] text-indigo-400">✓✓</span>
            </div>
            <div className="w-fit rounded-2xl rounded-bl-md bg-white/15 px-4 py-3 flex gap-1">
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white" />
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white" />
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          </div>
        </div>

        <ul className="relative grid grid-cols-2 gap-3 text-sm">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 text-indigo-50">
              <Icon size={18} className="shrink-0" /> {text}
            </li>
          ))}
        </ul>
      </aside>

      {/* Form side */}
      <main className="flex flex-col min-h-dvh">
        <div className="flex items-center justify-between px-5 sm:px-8 pt-5">
          <Logo size={34} className="lg:invisible" />
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-10">
          <div className="w-full max-w-sm animate-in">
            <h1 className="text-3xl font-bold tracking-tight text-fg">{title}</h1>
            <p className="mt-2 text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <p className="mt-8 text-center text-sm text-muted">{footer}</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
