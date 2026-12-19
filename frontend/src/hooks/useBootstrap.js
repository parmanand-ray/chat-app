import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { setUnauthorizedHandler } from "../lib/api";
import { disconnectSocket } from "../lib/socket";
import { clearSession, setAllUser, setFeatures, setUserData } from "../redux/userSlice";
import { resetMessages } from "../redux/messageSlice";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Users list (sidebar) dobara laao — socket pe naya user aaye tab bhi kaam aata hai
export const fetchAllUsers = async (dispatch) => {
  const { data } = await api.get("/api/user/all-users");
  dispatch(setAllUser(data.user || []));
};

// App start hone pe: server features + current user + users list load karo.
// Render free tier pe server "so" jaata hai — pehli request fail ho to kuch baar retry karo.
export default function useBootstrap() {
  const dispatch = useDispatch();
  const userId = useSelector((s) => s.user.userData?._id);
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    // Kisi bhi API pe 401 aaye (session expire) to user ko logout state me bhejo
    setUnauthorizedHandler(() => {
      disconnectSocket();
      dispatch(clearSession());
      dispatch(resetMessages());
    });
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;

    const loadFeatures = () =>
      api
        .get("/api/health")
        .then(({ data }) =>
          dispatch(setFeatures({ imageUpload: Boolean(data.imageUpload), maxImageMb: data.maxImageMb || 5 })),
        )
        .catch(() => {});

    const loadUser = async () => {
      for (let attempt = 0; attempt < 8 && !cancelled; attempt++) {
        try {
          const { data } = await api.get("/api/user/current");
          if (!cancelled) dispatch(setUserData(data.user));
          return;
        } catch (error) {
          const status = error.response?.status;
          // 401/404 = login nahi hai. Network error / 5xx = server jaag raha hai, retry.
          if (status && status < 500) break;
          if (!cancelled) setWakingUp(true);
          await wait(4000);
        }
      }
      if (!cancelled) dispatch(setUserData(null));
    };

    loadUser().finally(() => {
      if (!cancelled) setWakingUp(false);
      loadFeatures();
    });
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!userId) return;
    fetchAllUsers(dispatch).catch(() => dispatch(setAllUser([])));
  }, [userId, dispatch]);

  return { wakingUp };
}
