import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/chat/Sidebar";
import ChatWindow from "../components/chat/ChatWindow";
import EmptyChat from "../components/chat/EmptyChat";
import { selectSelectedUser, setSelectedUser } from "../redux/userSlice";
import { resetMessages } from "../redux/messageSlice";
import { displayName } from "../lib/format";

// Main chat screen. Khuli chat URL me rehti hai (?chat=<id>) — isse mobile pe
// browser ka back button chat band karke list pe le aata hai, aur refresh pe chat khuli rehti hai.
export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const chatId = params.get("chat");
  const { userData, allUsers } = useSelector((s) => s.user);
  const selectedUser = useSelector(selectSelectedUser);

  // URL -> Redux sync
  useEffect(() => {
    dispatch(setSelectedUser(chatId));
    if (!chatId) dispatch(resetMessages());
  }, [chatId, dispatch]);

  // URL me aisa user hai jo list me nahi (delete ho gaya) — chat band karo
  useEffect(() => {
    if (chatId && allUsers && !allUsers.some((u) => String(u._id) === chatId)) {
      navigate("/", { replace: true });
    }
  }, [chatId, allUsers, navigate]);

  const openChat = useCallback(
    (user) => {
      if (String(user._id) === chatId) return;
      // Pehle se chat khuli hai (desktop) to history me nayi entry mat banao.
      // fromList yaad rakhta hai ki list se aaye the — back pe history.back() kar sakein
      navigate(`/?chat=${user._id}`, {
        replace: Boolean(chatId),
        state: { fromList: chatId ? location.state?.fromList : true },
      });
    },
    [chatId, navigate, location.state],
  );

  const closeChat = () => (location.state?.fromList ? navigate(-1) : navigate("/", { replace: true }));

  return (
    <div className="h-dvh w-full flex overflow-hidden bg-bg">
      <Sidebar className={chatId ? "hidden lg:flex" : "flex"} onSelect={openChat} />
      <main className={`flex-1 min-w-0 ${chatId ? "flex" : "hidden lg:flex"}`}>
        {selectedUser ? (
          <ChatWindow key={selectedUser._id} user={selectedUser} onBack={closeChat} />
        ) : (
          <EmptyChat name={displayName(userData).split(" ")[0]} />
        )}
      </main>
    </div>
  );
}
