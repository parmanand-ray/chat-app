import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { IoArrowBack, IoCreateOutline, IoRefresh, IoSearch, IoTrashOutline } from "react-icons/io5";
import Avatar from "../components/ui/Avatar";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Spinner from "../components/ui/Spinner";
import ThemeToggle from "../components/ui/ThemeToggle";
import api, { errorMessage } from "../lib/api";
import { displayName } from "../lib/format";

// Role ka chhota badge
function RoleBadge({ role }) {
  return (
  <span
    className={`inline-flex h-6 items-center px-2.5 rounded-full text-[11px] font-semibold ${
      role === "admin" ? "bg-accent-soft text-accent-text" : "bg-surface-2 text-muted"
    }`}
  >
    {role}
  </span>);
}

// Admin panel: users ki list, search, edit (naam/username/email/role) aur delete
export default function Admin() {
  const me = useSelector((s) => s.user.userData);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Users fetch karo (loading=true pehle se hota hai / reload() set karta hai)
  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get("/api/admin/users");
      setUsers(data.users || []);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Couldn't load users"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Promise callback me state set hoti hai — effect body me seedha nahi
    Promise.resolve().then(fetchUsers);
  }, [fetchUsers]);

  const load = () => {
    setLoading(true);
    fetchUsers();
  };
  // "Is hafte join hue" ke liye page khulne ka time (render me Date.now() nahi chala sakte)
  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) =>
      [u.name, u.username, u.email].some((v) => v?.toLowerCase().includes(term)),
    );
  }, [users, q]);

  const stats = [
    ["Total users", users.length],
    ["Admins", users.filter((u) => u.role === "admin").length],
    [
      "Joined this week",
      users.filter((u) => now - new Date(u.createdAt).getTime() < 7 * 86400000).length,
    ],
  ];

  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name || "", username: u.username, email: u.email, role: u.role });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/api/admin/users/${editing._id}`, form);
      setUsers((list) => list.map((u) => (u._id === data.user._id ? data.user : u)));
      toast.success("User updated");
      setEditing(null);
    } catch (err) {
      toast.error(errorMessage(err, "Update failed"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/api/admin/users/${toDelete._id}`);
      setUsers((list) => list.filter((u) => u._id !== toDelete._id));
      toast.success("User deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Delete failed"));
    } finally {
      setDeleting(false);
    }
  };


  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-10 bg-bg/80 backdrop-blur border-b border-line">
        <div className="max-w-5xl mx-auto h-16 px-4 flex items-center gap-3">
          <Link
            to="/"
            aria-label="Back to chats"
            className="w-10 h-10 rounded-full flex items-center justify-center text-muted hover:text-fg hover:bg-surface-2"
          >
            <IoArrowBack size={21} />
          </Link>
          <h1 className="text-lg font-semibold text-fg flex-1">Admin panel</h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-surface border border-line p-4">
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-1 text-2xl font-bold text-fg">{loading ? "—" : value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <label className="flex-1 flex items-center gap-2 h-11 rounded-xl bg-surface border border-line px-3 focus-within:border-accent">
            <IoSearch className="text-muted" aria-hidden="true" />
            <span className="sr-only">Search users</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, username or email"
              className="flex-1 min-w-0 self-stretch bg-transparent outline-none text-sm text-fg placeholder:text-muted"
            />
          </label>
          <Button variant="secondary" onClick={load} aria-label="Refresh" className="!h-11 !px-3">
            <IoRefresh size={18} />
          </Button>
        </div>

        <div className="rounded-3xl bg-surface border border-line overflow-hidden">
          {loading ? (
            <div className="py-16 flex justify-center text-accent-text">
              <Spinner className="w-7 h-7" />
            </div>
          ) : error ? (
            <div className="py-16 text-center text-sm text-muted">
              {error}{" "}
              <button type="button" onClick={load} className="text-accent-text font-semibold hover:underline">
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted">No users found.</p>
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((u) => (
                <li key={u._id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar user={u} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-fg truncate flex items-center gap-2">
                      {displayName(u)} {u._id === me?._id && <span className="text-xs text-muted">(you)</span>}
                    </p>
                    <p className="text-xs text-muted truncate">
                      @{u.username} · {u.email}
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <RoleBadge role={u.role} />
                  </div>
                  <p className="hidden md:block text-xs text-muted w-28 text-right">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => openEdit(u)}
                    aria-label={`Edit ${displayName(u)}`}
                    className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-muted hover:text-fg hover:bg-surface-2"
                  >
                    <IoCreateOutline size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(u)}
                    disabled={u._id === me?._id}
                    aria-label={`Delete ${displayName(u)}`}
                    className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-muted hover:text-danger hover:bg-red-500/10 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <IoTrashOutline size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Modal open={Boolean(editing)} onClose={() => !saving && setEditing(null)} title="Edit user">
        <form onSubmit={save} className="space-y-4 pt-2">
          <Field label="Display name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field label="Username" value={form.username || ""} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Field label="Email" type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-fg mb-1.5">
              Role
            </label>
            <select
              id="role"
              value={form.role || "user"}
              disabled={editing?._id === me?._id}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full h-12 rounded-xl border border-line bg-surface px-3 text-fg outline-none focus:border-accent disabled:opacity-60"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete user?"
        message={`This permanently deletes ${toDelete ? displayName(toDelete) : ""} and all of their messages.`}
        confirmText="Delete"
        danger
        loading={deleting}
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
