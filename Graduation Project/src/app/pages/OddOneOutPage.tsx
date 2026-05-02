import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

const ROUNDS = 8;

type Round = {
  items: string[];
  oddIndex: number;
};

const GROUPS = [
  { base: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊"], odd: ["🌸"] },
  { base: ["🍎", "🍊", "🍋", "🍇", "🍓", "🍑"], odd: ["🚗"] },
  { base: ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐"], odd: ["🎸"] },
  { base: ["🌹", "🌻", "🌺", "🌷", "🌼", "🌸"], odd: ["🐟"] },
  { base: ["🚗", "🚕", "🚙", "🚌", "🚎", "🚐"], odd: ["🎂"] },
  { base: ["🍕", "🍔", "🌮", "🍜", "🍣", "🥗"], odd: ["⚡"] },
  { base: ["🎸", "🎹", "🥁", "🎺", "🎻", "🎷"], odd: ["🐠"] },
  { base: ["🌙", "⭐", "🌟", "💫", "✨", "🌠"], odd: ["🍦"] },
];

function generateRound(index: number): Round {
  const group = GROUPS[index % GROUPS.length];
  const shuffledBase = [...group.base].sort(() => Math.random() - 0.5).slice(0, 5);
  const oddIndex = Math.floor(Math.random() * 6);
  const items = [...shuffledBase];
  items.splice(oddIndex, 0, group.odd[0]);
  return { items, oddIndex };
}

type GameState = "idle" | "playing" | "result" | "done";

export function OddOneOutPage() {
  const { user, addSession } = useAuth();
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameState>("idle");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionSaved = useRef(false);

  useEffect(() => { if (!user) navigate("/login"); }, [user, navigate]);

  useEffect(() => {
    if (gameState === "playing") {
      setTimeLeft(10);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            handleTimeout();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current!); };
  }, [gameState, currentRound]);

  const handleTimeout = useCallback(() => {
    setIsCorrect(false);
    setSelected(-1);
    setGameState("result");
    setTimeout(() => nextRound(), 1200);
  }, []);

  const startGame = () => {
    const newRounds = Array.from({ length: ROUNDS }, (_, i) => generateRound(i));
    setRounds(newRounds);
    setCurrentRound(0);
    setScore(0);
    setSelected(null);
    setIsCorrect(null);
    setGameState("playing");
    sessionSaved.current = false;
  };

  const handleSelect = (index: number) => {
    if (gameState !== "playing" || selected !== null) return;
    clearInterval(timerRef.current!);
    const correct = index === rounds[currentRound].oddIndex;
    setSelected(index);
    setIsCorrect(correct);
    if (correct) setScore((s) => s + Math.max(10, timeLeft * 10));
    setGameState("result");
    setTimeout(() => nextRound(), 1000);
  };

  const nextRound = () => {
    const next = currentRound + 1;
    if (next >= ROUNDS) {
      setGameState("done");
      if (!sessionSaved.current) {
        sessionSaved.current = true;
        addSession({ game: "Find the Odd One Out", score, date: new Date().toISOString().split("T")[0] });
      }
    } else {
      setCurrentRound(next);
      setSelected(null);
      setIsCorrect(null);
      setGameState("playing");
    }
  };

  if (!user) return null;

  const round = rounds[currentRound];

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,107,53,0.15) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* Top Bar */}
      <div style={{ background: "rgba(10,10,26,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "1.4rem" }}>🔍</span>
          <span style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "1.1rem" }}>Find the Odd One Out</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ background: "rgba(255,107,53,0.2)", border: "1px solid rgba(255,107,53,0.4)", borderRadius: 100, padding: "6px 16px", display: "flex", alignItems: "center", gap: 6 }}>
            <span>⭐</span>
            <span style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033" }}>{score}</span>
          </div>
          {gameState === "playing" && (
            <div style={{ background: timeLeft <= 3 ? "rgba(255,61,154,0.2)" : "rgba(0,187,249,0.15)", border: `1px solid ${timeLeft <= 3 ? "rgba(255,61,154,0.4)" : "rgba(0,187,249,0.35)"}`, borderRadius: 100, padding: "6px 16px", display: "flex", alignItems: "center", gap: 6 }}>
              <span>⏱️</span>
              <span style={{ fontFamily: "'Fredoka One', cursive", color: timeLeft <= 3 ? "#FF3D9A" : "#00BBF9" }}>{timeLeft}s</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", zIndex: 1 }}>
        {gameState === "idle" && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <div style={{ fontSize: "5rem", marginBottom: 16 }}>🔍</div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "white", marginBottom: 12 }}>Find the Odd One Out</h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", marginBottom: 8 }}>Spot the item that doesn't belong to the group!</p>
            <ul style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.55)", fontSize: "0.85rem", marginBottom: 28, listStyle: "none", padding: 0 }}>
              <li>✅ You have 10 seconds per round</li>
              <li>✅ Faster answers = more points</li>
              <li>✅ 8 rounds total</li>
            </ul>
            <button onClick={startGame} style={{ fontFamily: "'Fredoka One', cursive", background: "linear-gradient(135deg, #FF6B35, #FFE033)", color: "#0A0A1A", border: "none", borderRadius: 50, padding: "14px 40px", fontSize: "1.2rem", cursor: "pointer", boxShadow: "0 0 24px rgba(255,107,53,0.4)" }}>
              🚀 Start Game
            </button>
          </motion.div>
        )}

        {(gameState === "playing" || gameState === "result") && round && (
          <div style={{ width: "100%", maxWidth: 500 }}>
            <div style={{ marginBottom: 20, textAlign: "center" }}>
              <p style={{ fontFamily: "'Fredoka One', cursive", color: "#FF6B35", fontSize: "1rem", marginBottom: 4 }}>Round {currentRound + 1} of {ROUNDS}</p>
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", fontSize: "0.9rem" }}>Which one doesn't belong? 🤔</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {round.items.map((item, i) => (
                <motion.button key={i} onClick={() => handleSelect(i)} whileHover={selected === null ? { scale: 1.05 } : {}} whileTap={selected === null ? { scale: 0.95 } : {}} style={{ aspectRatio: "1", borderRadius: 18, border: selected !== null ? (i === round.oddIndex ? "2px solid #00F5D4" : i === selected && !isCorrect ? "2px solid #FF3D9A" : "2px solid rgba(255,255,255,0.1)") : "2px solid rgba(255,255,255,0.12)", background: selected !== null ? (i === round.oddIndex ? "rgba(0,245,212,0.15)" : i === selected && !isCorrect ? "rgba(255,61,154,0.15)" : "rgba(255,255,255,0.04)") : "rgba(255,255,255,0.06)", cursor: selected === null ? "pointer" : "default", fontSize: "2.5rem", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                  {item}
                </motion.button>
              ))}
            </div>
            {selected !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: "'Fredoka One', cursive", color: isCorrect ? "#00F5D4" : "#FF3D9A", textAlign: "center", marginTop: 16, fontSize: "1.1rem" }}>
                {isCorrect ? `✨ Correct! +${Math.max(10, timeLeft * 10)} points!` : "❌ Not quite! Keep trying!"}
              </motion.p>
            )}
          </div>
        )}

        {gameState === "done" && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <div style={{ fontSize: "5rem", marginBottom: 16 }}>🏆</div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "#FFE033", marginBottom: 8 }}>Game Over!</h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", marginBottom: 20 }}>Final Score: <span style={{ color: "#FFE033", fontFamily: "'Fredoka One', cursive", fontSize: "1.4rem" }}>{score}</span></p>
            <div style={{ background: "rgba(0,245,212,0.08)", border: "1px solid rgba(0,245,212,0.25)", borderRadius: 16, padding: "14px 18px", marginBottom: 20, textAlign: "left" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ fontSize: "1.5rem" }}>🧠</span>
                <div>
                  <p style={{ fontFamily: "'Fredoka One', cursive", color: "#00F5D4", fontSize: "0.9rem", marginBottom: 4 }}>AI Feedback</p>
                  <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.85rem" }}>
                    {score >= 500 ? "Outstanding! Your visual attention is razor sharp! 🌟" : score >= 300 ? "Great focus! You're getting better at spotting patterns! 💪" : "Keep practicing! Visual attention improves with every session! 🚀"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={startGame} style={{ fontFamily: "'Fredoka One', cursive", background: "linear-gradient(135deg, #FF6B35, #FFE033)", color: "#0A0A1A", border: "none", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>🔄 Play Again</button>
              <button onClick={() => navigate("/games")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>🎮 Games</button>
              <button onClick={() => navigate("/dashboard")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(0,245,212,0.12)", border: "1px solid rgba(0,245,212,0.3)", color: "#00F5D4", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>📊 Dashboard</button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
