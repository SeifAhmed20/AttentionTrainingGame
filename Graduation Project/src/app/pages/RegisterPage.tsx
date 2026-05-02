import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim()) return setError("Please enter a username!");
    if (!email.trim()) return setError("Please enter your email!");
    if (password.length < 6) return setError("Password must be at least 6 characters!");
    if (password !== confirmPassword) return setError("Passwords don't match!");
    setLoading(true);
    const result = await register(username, email, password);
    if (result.success) {
      navigate("/games");
    } else {
      setError(result.error || "Registration failed. Please try again.");
    }
    setLoading(false);
  };

  const inputStyle = {
    fontFamily: "'Nunito', sans-serif",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: 14,
    color: "white",
    padding: "12px 12px 12px 38px",
    width: "100%",
    outline: "none",
    fontSize: "0.95rem",
  };

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,61,154,0.18) 0%, transparent 70%)", filter: "blur(50px)" }} />
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,227,51,0.12) 0%, transparent 70%)", filter: "blur(50px)" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 28,
          padding: "40px 36px",
          width: "100%",
          maxWidth: 460,
          backdropFilter: "blur(20px)",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🚀</div>
          <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.9rem", color: "white", marginBottom: 8 }}>
            Create Account
          </h1>
          <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", fontSize: "0.95rem" }}>
            Join and start training your super brain! ⭐
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", display: "block", marginBottom: 6 }}>
              Username
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="BrainChamp123"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#FF3D9A")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
              />
            </div>
          </div>

          <div>
            <label style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", display: "block", marginBottom: 6 }}>
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#FF3D9A")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
              />
            </div>
          </div>

          <div>
            <label style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", display: "block", marginBottom: 6 }}>
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 40 }}
                onFocus={(e) => (e.target.style.borderColor = "#FF3D9A")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
              />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: "rgba(255,255,255,0.4)", background: "none", border: "none", cursor: "pointer" }}
                onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", display: "block", marginBottom: 6 }}>
              Confirm Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 40 }}
                onFocus={(e) => (e.target.style.borderColor = "#FF3D9A")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
              />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: "rgba(255,255,255,0.4)", background: "none", border: "none", cursor: "pointer" }}
                onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "#FF3D9A", fontSize: "0.85rem", textAlign: "center" }}>
              ❌ {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              fontFamily: "'Fredoka One', cursive",
              background: loading ? "rgba(255,61,154,0.3)" : "linear-gradient(135deg, #FF3D9A, #9B5DE5)",
              color: "white",
              border: "none",
              borderRadius: 14,
              padding: "14px",
              fontSize: "1.1rem",
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: 4,
              boxShadow: loading ? "none" : "0 0 20px rgba(255,61,154,0.35)",
              transition: "all 0.3s",
            }}
          >
            {loading ? "Creating Account... 🌀" : "🎉 Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#FFE033", fontWeight: 600, textDecoration: "none" }}>
              Log in! 🔑
            </Link>
          </p>
        </div>
        <div className="mt-4 text-center">
          <Link to="/" style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.3)", fontSize: "0.8rem", textDecoration: "none" }}>
            ← Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
