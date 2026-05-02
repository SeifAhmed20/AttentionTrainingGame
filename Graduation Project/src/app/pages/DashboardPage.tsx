import { useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";

const GAME_META: Record<string, { color: string; bg: string; border: string; emoji: string; phaser?: boolean }> = {
  "Memory Cards":           { color: "#9B5DE5", bg: "rgba(155,93,229,0.12)",  border: "rgba(155,93,229,0.35)",  emoji: "🃏" },
  "Find the Odd One Out":   { color: "#FF6B35", bg: "rgba(255,107,53,0.12)",  border: "rgba(255,107,53,0.35)",  emoji: "🔍" },
  "Sound & Image Matching": { color: "#FF3D9A", bg: "rgba(255,61,154,0.12)",  border: "rgba(255,61,154,0.35)",  emoji: "🔊" },
  "Rapid Tap Target":       { color: "#FF6B35", bg: "rgba(255,107,53,0.12)",  border: "rgba(255,107,53,0.35)",  emoji: "🎯", phaser: true },
  "Number Sequence":        { color: "#00BBF9", bg: "rgba(0,187,249,0.12)",   border: "rgba(0,187,249,0.35)",   emoji: "🔢", phaser: true },
};

const ALL_GAMES = Object.keys(GAME_META);

function getAIFeedback(game: string, score: number, sessions: number): string {
  if (sessions === 0) return `You haven't played ${game} yet. Give it a try today! 🚀`;
  if (game === "Memory Cards") {
    if (score >= 350) return "Your working memory is exceptional! You're a true memory champion! 🏆";
    if (score >= 200) return "Solid memory skills! Each session strengthens your brain connections! 💪";
    return "Memory improves with practice. You're making great progress! Keep flipping! 🃏";
  }
  if (game === "Find the Odd One Out") {
    if (score >= 400) return "Incredible visual attention! You spot patterns like a hawk! 🦅";
    if (score >= 200) return "Good focus skills! Your visual attention is getting sharper! 🔍";
    return "Visual scanning is a skill that grows. You're building it every day! ⭐";
  }
  if (game === "Sound & Image Matching") {
    if (score >= 400) return "Outstanding recognition ability! Your multi-sensory focus is brilliant! 🌟";
    if (score >= 200) return "Nice matching skills! Recognition and focus are improving nicely! 🔊";
    return "Sound-image matching is tough! You're developing great focus skills! 💡";
  }
  if (game === "Rapid Tap Target") {
    if (score >= 200) return "Lightning-fast reactions! Your impulse control training is paying off! ⚡";
    if (score >= 100) return "Good reaction speed! Tap training is sharpening your focus! 🎯";
    return "Every tap session trains your brain's reaction pathways. Keep going! 🚀";
  }
  if (game === "Number Sequence") {
    if (score >= 350) return "Phenomenal working memory! Holding long sequences is a serious brain skill! 🔢";
    if (score >= 200) return "Strong sequence memory! Your focus during recall is impressive! 🧠";
    return "Number sequences get easier with practice. Your memory is growing! 💪";
  }
  return "Keep playing to build your skills! Every session counts! 🌟";
}

export function DashboardPage() {
  const { user, sessions } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user) return null;

  // Stats per game
  const gameStats = ALL_GAMES.map((game) => {
    const gameSessions = sessions.filter((s) => s.game === game);
    const totalScore = gameSessions.reduce((sum, s) => sum + s.score, 0);
    const bestScore = gameSessions.length > 0 ? Math.max(...gameSessions.map((s) => s.score)) : 0;
    return { game, sessions: gameSessions.length, totalScore, bestScore };
  });

  const totalSessions = sessions.length;
  const grandTotal = sessions.reduce((sum, s) => sum + s.score, 0);
  const bestSingle = sessions.length > 0 ? Math.max(...sessions.map((s) => s.score)) : 0;

  const recentSessions = [...sessions].slice(0, 10);

  const latestSession = sessions[0];
  const latestStats = latestSession ? gameStats.find((g) => g.game === latestSession.game) : null;

  const reactGames = gameStats.filter((g) => !GAME_META[g.game]?.phaser);
  const phaserGames = gameStats.filter((g) => GAME_META[g.game]?.phaser);

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", paddingTop: 80 }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(155,93,229,0.12) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0,245,212,0.1) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10" style={{ position: "relative", zIndex: 1 }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10"
        >
          <div>
            <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.6rem, 4vw, 2.5rem)", color: "white", marginBottom: 6 }}>
              Hi {user.username} 👋
            </h1>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.55)", fontSize: "0.95rem" }}>
              Here's your progress 📊
            </p>
          </div>
          <Link to="/games" style={{
            fontFamily: "'Fredoka One', cursive",
            background: "linear-gradient(135deg, #9B5DE5, #00BBF9)",
            color: "white", borderRadius: 50, padding: "12px 28px",
            fontSize: "1rem", textDecoration: "none",
            display: "inline-flex", alignItems: "center", gap: 8,
            boxShadow: "0 0 20px rgba(155,93,229,0.35)",
          }} className="hover:opacity-90 transition-all self-start sm:self-auto">
            🎮 Play Games
          </Link>
        </motion.div>

        {/* Overall Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}
        >
          {[
            { label: "Total Sessions", value: totalSessions, emoji: "🎮", color: "#9B5DE5" },
            { label: "Grand Total Score", value: grandTotal,   emoji: "⭐", color: "#FFE033" },
            { label: "Best Single Score", value: bestSingle,   emoji: "🏆", color: "#FF6B35" },
          ].map((stat, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.04)",
              border: `1px solid ${stat.color}40`,
              borderRadius: 20, padding: "20px 16px", textAlign: "center",
            }}>
              <div style={{ fontSize: "1.8rem", marginBottom: 6 }}>{stat.emoji}</div>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.8rem", color: stat.color }}>{stat.value}</div>
              <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── Classic Game Stats ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.2rem", color: "white" }}>🎯 Classic Game Stats</h2>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
            <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.7rem", fontWeight: 800, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.4)", borderRadius: 50, padding: "3px 10px", letterSpacing: 1 }}>
              REACT
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reactGames.map((gs, i) => <GameStatCard key={gs.game} gs={gs} index={i} delay={0.25} />)}
          </div>
        </motion.div>

        {/* ── Phaser Game Stats ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.35 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.2rem", color: "white" }}>⚡ Engine Game Stats</h2>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
            <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.7rem", fontWeight: 800, background: "rgba(155,93,229,0.15)", border: "1px solid rgba(155,93,229,0.4)", color: "#9B5DE5", borderRadius: 50, padding: "3px 10px", letterSpacing: 1 }}>
              PHASER.JS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {phaserGames.map((gs, i) => <GameStatCard key={gs.game} gs={gs} index={i} delay={0.4} />)}
          </div>
        </motion.div>

        {/* AI Feedback Card */}
        {latestSession && latestStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}
            style={{
              background: "rgba(0,245,212,0.06)", border: "1px solid rgba(0,245,212,0.2)",
              borderRadius: 20, padding: "22px 24px", marginBottom: 28,
              display: "flex", alignItems: "flex-start", gap: 14,
            }}
          >
            <div style={{ fontSize: "2.5rem", flexShrink: 0 }}>🧠</div>
            <div>
              <p style={{ fontFamily: "'Fredoka One', cursive", color: "#00F5D4", fontSize: "1rem", marginBottom: 6 }}>
                AI Coach Feedback
              </p>
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.9rem", lineHeight: 1.6, margin: 0 }}>
                {getAIFeedback(latestSession.game, latestSession.score, latestStats.sessions)}
              </p>
            </div>
          </motion.div>
        )}

        {/* Recent Sessions Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.55 }}
        >
          <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.4rem", color: "white", marginBottom: 16 }}>
            📅 Recent Sessions
          </h2>
          <div style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 20, overflow: "hidden",
          }}>
            {/* Table Header */}
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 100px 130px",
              padding: "12px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(255,255,255,0.03)",
            }}>
              {["Game", "Score", "Date"].map((col) => (
                <span key={col} style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {col}
                </span>
              ))}
            </div>

            {recentSessions.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center" }}>
                <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.35)", fontSize: "0.9rem" }}>
                  No sessions yet! Go play a game! 🎮
                </p>
              </div>
            ) : (
              recentSessions.map((session, i) => {
                const meta = GAME_META[session.game] || { color: "#9B5DE5", emoji: "🎮" };
                return (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.6 + i * 0.04 }}
                    style={{
                      display: "grid", gridTemplateColumns: "1fr 100px 130px",
                      padding: "14px 20px",
                      borderBottom: i < recentSessions.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "1.1rem" }}>{meta.emoji}</span>
                      <div>
                        <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.8)", fontSize: "0.85rem" }}>
                          {session.game}
                        </span>
                        {meta.phaser && (
                          <span style={{ marginLeft: 6, fontFamily: "'Nunito', sans-serif", fontSize: "0.62rem", fontWeight: 800, color: "#9B5DE5", background: "rgba(155,93,229,0.15)", border: "1px solid rgba(155,93,229,0.35)", borderRadius: 50, padding: "1px 6px" }}>
                            PHASER
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{ fontFamily: "'Fredoka One', cursive", color: meta.color, fontSize: "1rem" }}>
                      {session.score}
                    </span>
                    <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                      {session.date}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ── Reusable Game Stat Card ───────────────────────────────────────────────────
function GameStatCard({ gs, index, delay }: { gs: ReturnType<typeof Object.keys> extends string[] ? any : any; index: number; delay: number }) {
  const meta = GAME_META[gs.game];
  if (!meta) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay + index * 0.1 }}
      style={{ background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: 20, padding: "22px 20px" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: "1.6rem" }}>{meta.emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <p style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "0.95rem", margin: 0 }}>{gs.game}</p>
            {meta.phaser && (
              <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: "0.62rem", fontWeight: 800, color: "#9B5DE5", background: "rgba(155,93,229,0.15)", border: "1px solid rgba(155,93,229,0.35)", borderRadius: 50, padding: "1px 7px" }}>
                PHASER
              </span>
            )}
          </div>
          <p style={{ fontFamily: "'Nunito', sans-serif", color: meta.color, fontSize: "0.75rem", margin: 0 }}>
            {gs.sessions} session{gs.sessions !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: "10px 12px", textAlign: "center" }}>
          <p style={{ fontFamily: "'Fredoka One', cursive", color: meta.color, fontSize: "1.4rem", margin: 0 }}>{gs.totalScore}</p>
          <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.45)", fontSize: "0.7rem", margin: 0 }}>Total Score</p>
        </div>
        <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: "10px 12px", textAlign: "center" }}>
          <p style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033", fontSize: "1.4rem", margin: 0 }}>{gs.bestScore}</p>
          <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.45)", fontSize: "0.7rem", margin: 0 }}>Best Score</p>
        </div>
      </div>
    </motion.div>
  );
}
