import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Home from "./pages/Home";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Splash from "./components/ui/Splash";
import useBootstrap from "./hooks/useBootstrap";
import useSocketEvents from "./hooks/useSocketEvents";
import useUnreadTitle from "./hooks/useUnreadTitle";

// Login zaroori wale pages — login ke baad wapas wahi page khule isliye "from" yaad rakhte hain
function Protected({ children }) {
  const userData = useSelector((s) => s.user.userData);
  const location = useLocation();
  if (!userData) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function GuestOnly({ children }) {
  const userData = useSelector((s) => s.user.userData);
  const location = useLocation();
  if (userData) return <Navigate to={location.state?.from || "/"} replace />;
  return children;
}

function App() {
  const { wakingUp } = useBootstrap();
  useSocketEvents();
  useUnreadTitle();

  const { userData, authChecked } = useSelector((s) => s.user);

  // Pehla auth check hone tak splash dikhao (warna login page flash hota tha)
  if (!authChecked) return <Splash wakingUp={wakingUp} />;

  return (
    <Routes>
      <Route path="/" element={<Protected><Home /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route
        path="/admin"
        element={
          <Protected>{userData?.role === "admin" ? <Admin /> : <Navigate to="/" replace />}</Protected>
        }
      />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><SignUp /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      {/* Reset link login ho ya na ho, dono me khulna chahiye */}
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
