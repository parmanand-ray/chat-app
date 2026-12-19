import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { IoAtOutline, IoLockClosedOutline, IoMailOutline } from "react-icons/io5";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import api, { errorMessage } from "../lib/api";
import { setUserData } from "../redux/userSlice";

const USERNAME_RE = /^[a-zA-Z0-9_.]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Signup page — backend jaisi hi validation yaha bhi, taaki user ko turant feedback mile
export default function SignUp() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const next = {};
    if (!USERNAME_RE.test(form.username.trim()))
      next.username = "3–20 characters: letters, numbers, _ or .";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address";
    if (form.password.length < 6) next.password = "At least 6 characters";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/signup", {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Account created — welcome to Talko! 🎉");
      dispatch(setUserData(data.user));
    } catch (error) {
      setServerError(errorMessage(error, "Signup failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Talko and start chatting in seconds."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="inline-flex min-h-10 items-center font-semibold text-accent-text hover:underline">
            Log in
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
          label="Username"
          name="username"
          icon={IoAtOutline}
          autoComplete="username"
          placeholder="john_doe"
          value={form.username}
          onChange={onChange}
          error={errors.username}
          hint="This is how friends will find you."
        />
        <Field
          label="Email"
          name="email"
          type="email"
          icon={IoMailOutline}
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={onChange}
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          icon={IoLockClosedOutline}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <Button type="submit" loading={loading} className="w-full mt-2">
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
