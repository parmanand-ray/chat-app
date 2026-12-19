import { useEffect } from "react";
import { useSelector } from "react-redux";

// Browser tab title me total unread count dikhao: "(3) Talko"
export default function useUnreadTitle() {
  const total = useSelector((s) =>
    (s.user.allUsers || []).reduce((sum, u) => sum + (u.unreadCount || 0), 0),
  );
  useEffect(() => {
    document.title = total > 0 ? `(${total}) Talko — Real-Time Chat` : "Talko — Real-Time Chat";
  }, [total]);
}
