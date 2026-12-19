import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { IoAlertCircleOutline, IoLockClosedOutline } from "react-icons/io5";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import api, { errorMessage } from "../lib/api";

const MIN = 8;

// Email wale link se khulta hai: /reset-password/:token — naya password set karo
export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("checking"); // checking | ready | invalid
  const [invalidMsg, setInvalidMsg] = useState("");
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Page khulte hi token check — expired/used ho to form dikhane ka matlab nahi
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/api/auth/reset-password/${token}`)
      .then(() => !cancelled && setStatus("ready"))
      .catch((err) => {
        if (cancelled) return;
        setInvalidMsg(errorMessage(err, "This reset link is invalid or has expired."));
        setStatus("invalid");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.password.length < MIN) next.password = `At least ${MIN} characters`;
    if (form.confirm !== form.password) next.confirm = "Passwords don't match";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { data } = await api.post(`/api/auth/reset-password/${token}`, { password: form.password });
      toast.success(data.message || "Password updated — please log in");
      navigate("/login", { replace: true });
    } catch (err) {
      // Beech me token expire / use ho gaya
      if (err.response?.status === 400 && !/at least/i.test(err.response?.data?.message || "")) {
        setInvalidMsg(errorMessage(err));
        setStatus("invalid");
      } else {
        toast.error(errorMessage(err, "Couldn't reset password"));
      }
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = (
    <Link to="/login" className="inline-flex min-h-10 items-center font-semibold text-accent-text hover:underline">
      Back to log in
    </Link>
  );

  if (status === "checking") {
    return (
      <AuthLayout title="Reset password" subtitle="Checking your reset link…">
        <div className="flex justify-center py-6 text-accent-text">
          <Spinner className="w-7 h-7" />
        </div>
      </AuthLayout>
    );
  }

  if (status === "invalid") {
    return (
      <AuthLayout title="Link expired" subtitle="This password reset link can't be used." footer={backToLogin}>
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex gap-3 text-sm text-danger">
          <IoAlertCircleOutline size={20} className="shrink-0 mt-0.5" />
          <p>{invalidMsg}</p>
        </div>
        <Link
          to="/forgot-password"
          className="mt-5 h-12 w-full rounded-xl bg-accent text-accent-fg font-semibold inline-flex items-center justify-center hover:bg-accent-hover"
        >
          Request a new link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before." footer={backToLogin}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          label="New password"
          name="password"
          type="password"
          icon={IoLockClosedOutline}
          autoComplete="new-password"
          placeholder={`At least ${MIN} characters`}
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <Field
          label="Confirm new password"
          name="confirm"
          type="password"
          icon={IoLockClosedOutline}
          autoComplete="new-password"
          placeholder="Repeat the password"
          value={form.confirm}
          onChange={onChange}
          error={errors.confirm}
        />
        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Updating…" : "Update password"}
        </Button>
      </form>
    </AuthLayout>
  );
}
