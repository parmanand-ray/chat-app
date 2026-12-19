import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errorMessage } from "../lib/api";
import { disconnectSocket } from "../lib/socket";
import { clearSession } from "../redux/userSlice";
import { resetMessages } from "../redux/messageSlice";

// Logout logic ek jagah — sidebar aur profile dono yahi use karte hain
export default function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await api.post("/api/auth/logout");
      disconnectSocket();
      dispatch(resetMessages());
      dispatch(clearSession());
      toast.success("Logged out");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, "Logout failed"));
    } finally {
      setLoggingOut(false);
    }
  };

  return { logout, loggingOut };
}
