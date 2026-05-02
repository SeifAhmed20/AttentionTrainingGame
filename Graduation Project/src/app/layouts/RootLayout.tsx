import { Outlet, useLocation } from "react-router";
import { Navbar } from "../components/Navbar";

export function RootLayout() {
  const location = useLocation();
  // Hide navbar on in-game screen for distraction-free experience
  const hideNav = location.pathname.startsWith("/games/");

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", fontFamily: "'Nunito', sans-serif" }}>
      {!hideNav && <Navbar />}
      <Outlet />
    </div>
  );
}
