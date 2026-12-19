import { LogoMark } from "./Logo";
import Spinner from "./Spinner";

// App load hote waqt full-screen splash
export default function Splash({ wakingUp = false }) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-5 bg-bg px-6 text-center">
      <LogoMark size={64} className="animate-in" />
      <Spinner className="w-6 h-6 text-accent-text" />
      {wakingUp && (
        <p className="text-sm text-muted max-w-xs">
          Waking up the server… this can take up to a minute on the first visit.
        </p>
      )}
    </div>
  );
}
