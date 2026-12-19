import { useState } from "react";
import { Link } from "react-router-dom";
import { IoMailOutline, IoMailOpenOutline } from "react-icons/io5";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import api, { errorMessage } from "../lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Forgot password: email do, server reset link bhejega (message hamesha generic hota hai)
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError("Enter a valid email address");
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/forgot-password", { email: email.trim() });
      setSentMessage(data.message);
    } catch (err) {
      setError(errorMessage(err, "Couldn't send reset link"));
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = (
    <Link to="/login" className="inline-flex min-h-10 items-center font-semibold text-accent-text hover:underline">
      Back to log in
    </Link>
  );

  // Request bhej diya — confirmation screen
  if (sentMessage) {
    return (
      <AuthLayout title="Check your inbox" subtitle="We've processed your request." footer={backToLogin}>
        <div role="status" className="rounded-2xl border border-line bg-surface p-5 flex gap-4">
          <span className="w-11 h-11 shrink-0 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center">
            <IoMailOpenOutline size={22} />
          </span>
          <div className="text-sm min-w-0">
            <p className="text-fg font-medium">{sentMessage}.</p>
            <p className="mt-1 text-muted">The link expires in 30 minutes. Don't forget to check your spam folder.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSentMessage("")}
          className="mt-4 min-h-10 text-sm font-medium text-accent-text hover:underline"
        >
          Use a different email
        </button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your account email and we'll send you a link to reset it."
      footer={backToLogin}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          label="Email"
          type="email"
          icon={IoMailOutline}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          error={error}
        />
        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Sending…" : "Send reset link"}
        </Button>
      </form>
    </AuthLayout>
  );
}
