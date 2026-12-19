import Modal from "../ui/Modal";
import Avatar from "../ui/Avatar";
import { displayName, formatLastSeen } from "../../lib/format";

// Contact ki details + is chat me share hui photos
export default function ContactInfo({ open, onClose, user, online, messages, onImage }) {
  if (!user) return null;
  const photos = messages.filter((m) => m.image && !m.deletedAt).slice(-9).reverse();
  const joined = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString([], { month: "long", year: "numeric" })
    : null;

  return (
    <Modal open={open} onClose={onClose} title="Contact info">
      <div className="flex flex-col items-center text-center pt-2">
        <Avatar user={user} size="xl" online={online} />
        <h3 className="mt-4 text-xl font-semibold text-fg">{displayName(user)}</h3>
        <p className="text-sm text-muted">@{user.username}</p>
        <p className={`mt-1 text-xs ${online ? "text-success" : "text-muted"}`}>
          {online ? "Online" : formatLastSeen(user.lastSeen)}
        </p>
      </div>

      <dl className="mt-6 space-y-4">
        <div className="rounded-2xl bg-surface-2 p-4">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">About</dt>
          <dd className="mt-1 text-sm text-fg whitespace-pre-wrap">{user.bio || "Hey there! I'm using Talko."}</dd>
        </div>
        {joined && (
          <div className="rounded-2xl bg-surface-2 p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">Joined</dt>
            <dd className="mt-1 text-sm text-fg">{joined}</dd>
          </div>
        )}
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">Shared photos</dt>
          <dd>
            {photos.length ? (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((m) => (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => onImage(m.image)}
                    className="aspect-square overflow-hidden rounded-xl bg-surface-2"
                    aria-label="Open photo"
                  >
                    <img src={m.image} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No photos shared yet.</p>
            )}
          </dd>
        </div>
      </dl>
    </Modal>
  );
}
