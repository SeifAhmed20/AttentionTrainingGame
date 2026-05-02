import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

const games = [
  {
    id: "memory",
    emoji: "🃏",
    name: "Memory Cards",
    skill: "Working Memory",
    skillColor: "#9B5DE5",
    desc: "Flip cards and find matching emoji pairs! Challenge your brain to remember where each card is hiding.",
    difficulty: "Easy",
    diffColor: "#00F5D4",
    diffBg: "rgba(0,245,212,0.15)",
    diffBorder: "rgba(0,245,212,0.3)",
    gradient: "linear-gradient(135deg, rgba(155,93,229,0.25), rgba(0,187,249,0.15))",
    border: "rgba(155,93,229,0.4)",
    glow: "rgba(155,93,229,0.2)",
    path: "/games/memory",
    phaser: false,
  },
  {
    id: "odd",
    emoji: "🔍",
    name: "Find the Odd One Out",
    skill: "Visual Attention",
    skillColor: "#FF6B35",
    desc: "Spot the one item that doesn't match the others! Race against time to sharpen your visual focus.",
    difficulty: "Medium",
    diffColor: "#FFE033",
    diffBg: "rgba(255,227,51,0.12)",
    diffBorder: "rgba(255,227,51,0.3)",
    gradient: "linear-gradient(135deg, rgba(255,107,53,0.25), rgba(255,227,51,0.12))",
    border: "rgba(255,107,53,0.4)",
    glow: "rgba(255,107,53,0.2)",
    path: "/games/odd",
    phaser: false,
  },
  {
    id: "sound",
    emoji: "🔊",
    name: "Sound & Image Matching",
    skill: "Recognition & Focus",
    skillColor: "#FF3D9A",
    desc: "Match emoji sounds to their images! Engage both your visual and auditory attention systems.",
    difficulty: "Hard",
    diffColor: "#FF3D9A",
    diffBg: "rgba(255,61,154,0.12)",
    diffBorder: "rgba(255,61,154,0.3)",
    gradient: "linear-gradient(135deg, rgba(255,61,154,0.25), rgba(155,93,229,0.15))",
    border: "rgba(255,61,154,0.4)",
    glow: "rgba(255,61,154,0.2)",
    path: "/games/sound",
    phaser: false,
  },
  {
    id: "rapid-tap",
    emoji: "🎯",
    name: "Rapid Tap Target",
    skill: "Reaction & Impulse Control",
    skillColor: "#FF6B35",
    desc: "Tap the glowing targets before they vanish! Race against shrinking timers to train your reaction speed and impulse control.",
    difficulty: "Medium",
    diffColor: "#FFE033",
    diffBg: "rgba(255,227,51,0.12)",
    diffBorder: "rgba(255,227,51,0.3)",
    gradient: "linear-gradient(135deg, rgba(255,107,53,0.25), rgba(155,93,229,0.15))",
    border: "rgba(255,107,53,0.4)",
    glow: "rgba(255,107,53,0.2)",
    path: "/games/rapid-tap",
    phaser: true,
  },
  {
    id: "number-sequence",
    emoji: "🔢",
    name: "Number Sequence",
    skill: "Working Memory & Focus",
    skillColor: "#00BBF9",
    desc: "Watch numbers flash on screen, then type them back in order! Sequences grow longer every round to push your memory further.",
    difficulty: "Hard",
    diffColor: "#FF3D9A",
    diffBg: "rgba(255,61,154,0.12)",
    diffBorder: "rgba(255,61,154,0.3)",
    gradient: "linear-gradient(135deg, rgba(0,187,249,0.25), rgba(155,93,229,0.15))",
    border: "rgba(0,187,249,0.4)",
    glow: "rgba(0,187,249,0.2)",
    path: "/games/number-sequence",
    phaser: true,
  },
];

export function GameSelectionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user) return null;

  const reactGames = games.filter((g) => !g.phaser);
  const phaserGames = games.filter((g) => g.phaser);

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", paddingTop: 80 }}>
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(155,93,229,0.15) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0,187,249,0.12) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12" style={{ position: "relative", zIndex: 1 }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", color: "white", marginBottom: 6 }}>
              Hey {user.username}! 👋
            </h1>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)" }}>
              Choose your brain workout for today 🧠
            </p>
          </div>
          <Link
            to="/dashboard"
            style={{
              fontFamily: "'Nunito', sans-serif",
              background: "rgba(0,187,249,0.12)",
              border: "1px solid rgba(0,187,249,0.35)",
              color: "#00BBF9",
              borderRadius: 50,
              padding: "10px 22px",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
            className="hover:bg-cyan-500/20 transition-all"
          >
            📊 My Dashboard
          </Link>
        </motion.div>

        {/* ── React Games Section ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-4 flex items-center gap-3"
        >
          <span style={{ fontFamily: "'Fredoka One', cursive", color: "rgba(255,255,255,0.9)", fontSize: "1.1rem" }}>
            🎮 Classic Games
          </span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
          <span style={{
            fontFamily: "'Nunito', sans-serif", fontSize: "0.72rem", fontWeight: 800,
            background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)",
            color: "rgba(255,255,255,0.4)", borderRadius: 50, padding: "3px 12px", letterSpacing: 1,
          }}>
            REACT
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {reactGames.map((game, i) => (
            <GameCard key={game.id} game={game} index={i} />
          ))}
        </div>

        {/* ── Phaser Games Section ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="mb-4 flex items-center gap-3"
        >
          <span style={{ fontFamily: "'Fredoka One', cursive", color: "rgba(255,255,255,0.9)", fontSize: "1.1rem" }}>
            ⚡ Engine Games
          </span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
          <span style={{
            fontFamily: "'Nunito', sans-serif", fontSize: "0.72rem", fontWeight: 800,
            background: "rgba(155,93,229,0.15)", border: "1px solid rgba(155,93,229,0.4)",
            color: "#9B5DE5", borderRadius: 50, padding: "3px 12px", letterSpacing: 1,
          }}>
            PHASER.JS
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {phaserGames.map((game, i) => (
            <GameCard key={game.id} game={game} index={i + reactGames.length} />
          ))}
        </div>

        {/* Tips Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          style={{
            background: "rgba(255,224,51,0.07)",
            border: "1px solid rgba(255,224,51,0.2)",
            borderRadius: 20,
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span style={{ fontSize: "2rem" }}>💡</span>
          <div>
            <p style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033", fontSize: "1rem", marginBottom: 2 }}>
              Pro Tip!
            </p>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", fontSize: "0.85rem" }}>
              Play at least one game every day for 5 minutes! Consistency is the key to improving your focus and attention. You've got this! 💪
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ── Reusable Game Card ────────────────────────────────────────────────────────
function GameCard({ game, index }: { game: typeof games[0]; index: number }) {
  const diffStars = game.difficulty === "Easy" ? "⭐" : game.difficulty === "Medium" ? "⭐⭐" : "⭐⭐⭐";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -6 }}
      style={{
        background: game.gradient,
        border: `1px solid ${game.border}`,
        borderRadius: 28,
        padding: "32px 28px",
        backdropFilter: "blur(10px)",
        boxShadow: `0 0 40px ${game.glow}`,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Phaser badge */}
      {game.phaser && (
        <div style={{
          position: "absolute", top: 16, right: 16,
          background: "rgba(155,93,229,0.2)", border: "1px solid rgba(155,93,229,0.5)",
          borderRadius: 50, padding: "3px 10px",
          fontFamily: "'Nunito', sans-serif", fontWeight: 800,
          fontSize: "0.65rem", color: "#9B5DE5", letterSpacing: 1,
        }}>
          ⚡ PHASER.JS
        </div>
      )}

      {/* Emoji */}
      <div style={{ fontSize: "3.5rem" }}>{game.emoji}</div>

      {/* Skill Tag */}
      <div>
        <span style={{
          fontFamily: "'Nunito', sans-serif", fontSize: "0.75rem",
          color: game.skillColor,
          background: `${game.skillColor}25`,
          border: `1px solid ${game.skillColor}50`,
          borderRadius: 100, padding: "3px 12px",
        }}>
          {game.skill}
        </span>
      </div>

      {/* Name */}
      <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.5rem", color: "white", margin: 0 }}>
        {game.name}
      </h2>

      {/* Description */}
      <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.9rem", lineHeight: 1.6, flex: 1 }}>
        {game.desc}
      </p>

      {/* Difficulty + Play */}
      <div className="flex items-center justify-between mt-2">
        <span style={{
          fontFamily: "'Nunito', sans-serif", fontSize: "0.8rem",
          color: game.diffColor, background: game.diffBg,
          border: `1px solid ${game.diffBorder}`,
          borderRadius: 100, padding: "4px 12px",
        }}>
          {diffStars} {game.difficulty}
        </span>
        <Link
          to={game.path}
          style={{
            fontFamily: "'Fredoka One', cursive",
            background: game.skillColor,
            color: "white", borderRadius: 100,
            padding: "10px 24px", fontSize: "1rem",
            textDecoration: "none",
            boxShadow: `0 0 16px ${game.skillColor}60`,
          }}
          className="hover:opacity-90 transition-all"
        >
          Play! 🎮
        </Link>
      </div>
    </motion.div>
  );
}
