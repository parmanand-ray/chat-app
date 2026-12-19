import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  IoArrowBack,
  IoCameraOutline,
  IoLogOutOutline,
  IoMoonOutline,
  IoSunnyOutline,
  IoTrashOutline,
} from "react-icons/io5";
import Avatar from "../components/ui/Avatar";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import api, { errorMessage } from "../lib/api";
import { useTheme } from "../lib/useTheme";
import useLogout from "../hooks/useLogout";
import { setUserData } from "../redux/userSlice";

const BIO_MAX = 160;

// Profile & settings: naam, bio, avatar edit + theme + logout
export default function Profile() {
  const dispatch = useDispatch();
  const { userData, features } = useSelector((s) => s.user);
  const { theme, setTheme } = useTheme();
  const { logout, loggingOut } = useLogout();

  const [name, setName] = useState(userData?.name || "");
  const [bio, setBio] = useState(userData?.bio || "");
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const fileRef = useRef(null);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const dirty =
    name.trim() !== (userData?.name || "") || bio.trim() !== (userData?.bio || "") || Boolean(file) || removeImage;

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Please choose an image");
    if (f.size > features.maxImageMb * 1024 * 1024) return toast.error(`Image must be under ${features.maxImageMb}MB`);
    setFile(f);
    setRemoveImage(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!dirty) return;
    setSaving(true);
    try {
      const form = new FormData();
      form.append("name", name.trim());
      form.append("bio", bio.trim());
      if (file) form.append("image", file);
      if (removeImage) form.append("removeImage", "true");
      const { data } = await api.put("/api/user/profile", form);
      dispatch(setUserData(data.user));
      setFile(null);
      setRemoveImage(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't update profile"));
    } finally {
      setSaving(false);
    }
  };

  // Avatar preview: nayi file > remove > current
  const avatarSrc = preview || (removeImage ? "" : userData?.image || "");

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-10 bg-bg/80 backdrop-blur border-b border-line">
        <div className="max-w-2xl mx-auto h-16 px-4 flex items-center gap-3">
          <Link
            to="/"
            aria-label="Back to chats"
            className="w-10 h-10 rounded-full flex items-center justify-center text-muted hover:text-fg hover:bg-surface-2"
          >
            <IoArrowBack size={21} />
          </Link>
          <h1 className="text-lg font-semibold text-fg">Profile & settings</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 sm:py-10 space-y-6">
        {/* Profile card */}
        <form onSubmit={handleSave} className="rounded-3xl bg-surface border border-line p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative">
              <Avatar user={userData} src={avatarSrc} size="2xl" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={!features.imageUpload}
                aria-label="Change profile photo"
                title={features.imageUpload ? "Change photo" : "Photo upload isn't set up on this server"}
                className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-accent text-accent-fg flex items-center justify-center shadow-lg ring-4 ring-surface hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IoCameraOutline size={19} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickFile} />
            </div>
            <div className="text-center sm:text-left min-w-0">
              <p className="text-xl font-semibold text-fg truncate">{name.trim() || userData?.username}</p>
              <p className="text-sm text-muted truncate">@{userData?.username}</p>
              {!features.imageUpload ? (
                <p className="mt-2 text-xs text-muted">Photo upload is disabled on this server.</p>
              ) : (
                (userData?.image || file) &&
                !removeImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setRemoveImage(true);
                    }}
                    className="mt-2 text-xs font-medium text-danger inline-flex items-center gap-1 hover:underline"
                  >
                    <IoTrashOutline /> Remove photo
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-5">
            <Field
              label="Display name"
              value={name}
              maxLength={50}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              hint="Shown to people you chat with."
            />
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-fg mb-1.5">
                About
              </label>
              <textarea
                id="bio"
                value={bio}
                maxLength={BIO_MAX}
                rows={3}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A few words about you"
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-[15px] text-fg outline-none resize-none focus:border-accent focus:ring-4 focus:ring-[var(--accent-soft)] placeholder:text-muted/70"
              />
              <p className="mt-1 text-xs text-muted text-right">
                {bio.length}/{BIO_MAX}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Username" value={userData?.username || ""} readOnly disabled />
              <Field label="Email" value={userData?.email || ""} readOnly disabled />
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              disabled={!dirty || saving}
              onClick={() => {
                setName(userData?.name || "");
                setBio(userData?.bio || "");
                setFile(null);
                setRemoveImage(false);
              }}
            >
              Discard
            </Button>
            <Button type="submit" loading={saving} disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </form>

        {/* Appearance */}
        <section className="rounded-3xl bg-surface border border-line p-5 sm:p-8 shadow-sm">
          <h2 className="font-semibold text-fg">Appearance</h2>
          <p className="text-sm text-muted mt-1">Choose how Talko looks on this device.</p>
          <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Theme">
            {[
              ["light", "Light", IoSunnyOutline],
              ["dark", "Dark", IoMoonOutline],
            ].map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={theme === key}
                onClick={() => setTheme(key)}
                className={`h-14 rounded-2xl border-2 flex items-center justify-center gap-2 font-medium transition ${
                  theme === key ? "border-accent bg-accent-soft text-accent-text" : "border-line text-fg hover:bg-surface-2"
                }`}
              >
                <Icon size={19} /> {label}
              </button>
            ))}
          </div>
        </section>

        {/* Account */}
        <section className="rounded-3xl bg-surface border border-line p-5 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-fg">Log out</h2>
            <p className="text-sm text-muted mt-1">End your session on this device.</p>
          </div>
          <Button variant="secondary" onClick={() => setConfirmLogout(true)} className="!text-danger">
            <IoLogOutOutline size={18} /> Log out
          </Button>
        </section>
      </main>

      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        message="You'll need to log in again to see your messages."
        confirmText="Log out"
        danger
        loading={loggingOut}
        onConfirm={logout}
        onClose={() => setConfirmLogout(false)}
      />
    </div>
  );
}
