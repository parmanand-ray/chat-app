import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { IoLockClosedOutline, IoPersonOutline } from "react-icons/io5";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import api, { errorMessage } from "../lib/api";
import { setUserData } from "../redux/userSlice";

// Login page — username ya email dono se login
export default function Login() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ loginID: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Client side basic validation
    const next = {};
    if (!form.loginID.trim()) next.loginID = "Enter your username or email";
    if (!form.password) next.password = "Enter your password";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/login", form);
      toast.success(`Welcome back, ${data.user.name || data.user.username}!`);
      // userData set hote hi GuestOnly route khud "/" pe bhej dega
      dispatch(setUserData(data.user));
    } catch (error) {
      setServerError(errorMessage(error, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue your conversations."
      footer={
        <>
          New to Talko?{" "}
          <Link to="/signup" className="inline-flex min-h-10 items-center font-semibold text-accent-text hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-danger">
            {serverError}
          </div>
        )}
        <Field
          label="Username or email"
          name="loginID"
          icon={IoPersonOutline}
          autoComplete="username"
          placeholder="you@example.com"
          value={form.loginID}
          onChange={onChange}
          error={errors.loginID}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          icon={IoLockClosedOutline}
          autoComplete="current-password"
          placeholder="••••••••"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        {/* Password bhool gaye? — reset flow */}
        <div className="flex justify-end -mt-1">
          <Link to="/forgot-password" className="min-h-10 inline-flex items-center text-sm font-medium text-accent-text hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={loading} className="w-full mt-2">
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
