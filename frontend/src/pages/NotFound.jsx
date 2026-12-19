import { Link } from "react-router-dom";
import { LogoMark } from "../components/ui/Logo";

// Galat URL pe 404 page
export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
      <LogoMark size={56} />
      <h1 className="text-5xl font-bold text-fg">404</h1>
      <p className="text-muted">This page doesn't exist.</p>
      <Link to="/" className="h-11 px-5 rounded-xl bg-accent text-accent-fg font-semibold inline-flex items-center hover:bg-accent-hover">
        Back to chats
      </Link>
    </div>
  );
}
