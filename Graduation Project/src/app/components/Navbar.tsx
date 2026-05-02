import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      style={{
        background: "rgba(10,10,26,0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xl">🧠</span>
            <span
              style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033" }}
              className="text-lg hidden sm:block"
            >
              Attention Training
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {!user && (
              <>
                <a
                  href="#games"
                  style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)" }}
                  className="hover:text-white transition-colors text-sm"
                >
                  Games
                </a>
                <a
                  href="#how-it-works"
                  style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)" }}
                  className="hover:text-white transition-colors text-sm"
                >
                  How It Works
                </a>
                <a
                  href="#about"
                  style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)" }}
                  className="hover:text-white transition-colors text-sm"
                >
                  About
                </a>
              </>
            )}
            {user && (
              <>
                <Link
                  to="/games"
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    color: isActive("/games") ? "#00BBF9" : "rgba(255,255,255,0.75)",
                  }}
                  className="hover:text-white transition-colors text-sm"
                >
                  Games
                </Link>
                <Link
                  to="/dashboard"
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    color: isActive("/dashboard") ? "#00BBF9" : "rgba(255,255,255,0.75)",
                  }}
                  className="hover:text-white transition-colors text-sm"
                >
                  Dashboard
                </Link>
              </>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <span
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    color: "#00F5D4",
                    background: "rgba(0,245,212,0.1)",
                    border: "1px solid rgba(0,245,212,0.3)",
                  }}
                  className="text-sm px-3 py-1 rounded-full"
                >
                  👋 {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    background: "rgba(255,61,154,0.15)",
                    border: "1px solid rgba(255,61,154,0.4)",
                    color: "#FF3D9A",
                  }}
                  className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-full hover:bg-pink-500/20 transition-all"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    color: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                  className="text-sm px-4 py-1.5 rounded-full hover:border-white/40 transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    background: "linear-gradient(135deg, #9B5DE5, #00BBF9)",
                    color: "white",
                  }}
                  className="text-sm px-4 py-1.5 rounded-full hover:opacity-90 transition-all shadow-lg"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          style={{ background: "rgba(10,10,26,0.97)", borderTop: "1px solid rgba(255,255,255,0.08)" }}
          className="md:hidden px-4 py-4 flex flex-col gap-3"
        >
          {user ? (
            <>
              <Link
                to="/games"
                onClick={() => setMenuOpen(false)}
                style={{ fontFamily: "'Nunito', sans-serif", color: "white" }}
                className="py-2"
              >
                🎮 Games
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                style={{ fontFamily: "'Nunito', sans-serif", color: "white" }}
                className="py-2"
              >
                📊 Dashboard
              </Link>
              <button
                onClick={() => { handleLogout(); setMenuOpen(false); }}
                style={{ fontFamily: "'Nunito', sans-serif", color: "#FF3D9A" }}
                className="py-2 text-left"
              >
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <a href="#games" onClick={() => setMenuOpen(false)} style={{ fontFamily: "'Nunito', sans-serif", color: "white" }} className="py-2">
                🎮 Games
              </a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)} style={{ fontFamily: "'Nunito', sans-serif", color: "white" }} className="py-2">
                ❓ How It Works
              </a>
              <Link to="/login" onClick={() => setMenuOpen(false)} style={{ fontFamily: "'Nunito', sans-serif", color: "#00BBF9" }} className="py-2">
                🔑 Log In
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} style={{ fontFamily: "'Nunito', sans-serif", color: "#FFE033" }} className="py-2">
                ✨ Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
