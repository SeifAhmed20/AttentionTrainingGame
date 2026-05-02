import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

const ROUNDS = 8;

type Round = {
  prompt: { emoji: string; label: string };
  options: { emoji: string; label: string }[];
  correctIndex: number;
};

const ITEMS = [
  { emoji: "🐶", label: "Dog" },
  { emoji: "🐱", label: "Cat" },
  { emoji: "🐸", label: "Frog" },
  { emoji: "🦁", label: "Lion" },
  { emoji: "🐮", label: "Cow" },
  { emoji: "🐧", label: "Penguin" },
  { emoji: "🦋", label: "Butterfly" },
  { emoji: "🐘", label: "Elephant" },
  { emoji: "🦊", label: "Fox" },
  { emoji: "🐺", label: "Wolf" },
  { emoji: "🦄", label: "Unicorn" },
  { emoji: "🦉", label: "Owl" },
];

function generateRounds(): Round[] {
  const shuffled = [...ITEMS].sort(() => Math.random() - 0.5);
  return Array.from({ length: ROUNDS }, (_, i) => {
    const prompt = shuffled[i % shuffled.length];
    const wrong = shuffled.filter((x) => x.label !== prompt.label).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [...wrong, prompt].sort(() => Math.random() - 0.5);
    const correctIndex = options.findIndex((x) => x.label === prompt.label);
    return { prompt, options, correctIndex };
  });
}

type GameState = "idle" | "playing" | "result" | "done";

export function SoundMatchPage() {
  const { user, addSession } = useAuth();
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameState>("idle");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [timeLeft, setTimeLeft] = useState(12);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionSaved = useRef(false);

  useEffect(() => { if (!user) navigate("/login"); }, [user, navigate]);

  useEffect(() => {
    if (gameState === "playing") {
      setTimeLeft(12);
      setShowEmoji(false);
      // Flash the prompt briefly
      setTimeout(() => setShowEmoji(true), 300);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            doTimeout();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current!); };
  }, [gameState, currentRound]);

  const doTimeout = () => {
    setIsCorrect(false);
    setSelected(-1);
    setGameState("result");
    setTimeout(() => nextRound(), 1200);
  };

  const startGame = () => {
    setRounds(generateRounds());
    setCurrentRound(0);
    setScore(0);
    setSelected(null);
    setIsCorrect(null);
    setShowEmoji(false);
    setGameState("playing");
    sessionSaved.current = false;
  };

  const handleSelect = (index: number) => {
    if (gameState !== "playing" || selected !== null) return;
    clearInterval(timerRef.current!);
    const correct = index === rounds[currentRound].correctIndex;
    setSelected(index);
    setIsCorrect(correct);
    if (correct) setScore((s) => s + Math.max(20, timeLeft * 8));
    setGameState("result");
    setTimeout(() => nextRound(), 1100);
  };

  const nextRound = () => {
    const next = currentRound + 1;
    if (next >= ROUNDS) {
      setGameState("done");
      if (!sessionSaved.current) {
        sessionSaved.current = true;
        addSession({ game: "Sound & Image Matching", score, date: new Date().toISOString().split("T")[0] });
      }
    } else {
      setCurrentRound(next);
      setSelected(null);
      setIsCorrect(null);
      setShowEmoji(false);
      setGameState("playing");
    }
  };

  if (!user) return null;
  const round = rounds[currentRound];

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute bottom-1/3 left-1/3 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,61,154,0.15) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* Top Bar */}
      <div style={{ background: "rgba(10,10,26,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "1.4rem" }}>🔊</span>
          <span style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "1.1rem" }}>Sound & Image Matching</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ background: "rgba(255,61,154,0.2)", border: "1px solid rgba(255,61,154,0.4)", borderRadius: 100, padding: "6px 16px", display: "flex", alignItems: "center", gap: 6 }}>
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
            <div style={{ fontSize: "5rem", marginBottom: 16 }}>🔊</div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "white", marginBottom: 12 }}>Sound & Image Matching</h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", marginBottom: 8 }}>See the name, find the matching emoji!</p>
            <ul style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.55)", fontSize: "0.85rem", marginBottom: 28, listStyle: "none", padding: 0 }}>
              <li>✅ A word appears — find the matching image</li>
              <li>✅ 12 seconds per round</li>
              <li>✅ Faster = more points</li>
              <li>✅ 8 rounds total</li>
            </ul>
            <button onClick={startGame} style={{ fontFamily: "'Fredoka One', cursive", background: "linear-gradient(135deg, #FF3D9A, #9B5DE5)", color: "white", border: "none", borderRadius: 50, padding: "14px 40px", fontSize: "1.2rem", cursor: "pointer", boxShadow: "0 0 24px rgba(255,61,154,0.4)" }}>
              🚀 Start Game
            </button>
          </motion.div>
        )}

        {(gameState === "playing" || gameState === "result") && round && (
          <div style={{ width: "100%", maxWidth: 480 }}>
            <div style={{ marginBottom: 20, textAlign: "center" }}>
              <p style={{ fontFamily: "'Fredoka One', cursive", color: "#FF3D9A", fontSize: "1rem", marginBottom: 4 }}>Round {currentRound + 1} of {ROUNDS}</p>
            </div>

            {/* Prompt */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentRound}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: showEmoji ? 1 : 0, scale: showEmoji ? 1 : 0.5 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{ background: "rgba(255,61,154,0.15)", border: "2px solid rgba(255,61,154,0.4)", borderRadius: 24, padding: "28px 20px", textAlign: "center", marginBottom: 24, boxShadow: "0 0 30px rgba(255,61,154,0.15)" }}
              >
                <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", marginBottom: 6 }}>Find the image that matches:</p>
                <p style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "2.5rem" }}>
                  {round.prompt.label}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Options */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              {round.options.map((opt, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleSelect(i)}
                  whileHover={selected === null ? { scale: 1.04 } : {}}
                  whileTap={selected === null ? { scale: 0.96 } : {}}
                  style={{
                    aspectRatio: "1.4",
                    borderRadius: 18,
                    border: selected !== null ? (i === round.correctIndex ? "2px solid #00F5D4" : i === selected && !isCorrect ? "2px solid #FF3D9A" : "2px solid rgba(255,255,255,0.1)") : "2px solid rgba(255,255,255,0.14)",
                    background: selected !== null ? (i === round.correctIndex ? "rgba(0,245,212,0.15)" : i === selected && !isCorrect ? "rgba(255,61,154,0.15)" : "rgba(255,255,255,0.04)") : "rgba(255,255,255,0.06)",
                    cursor: selected === null ? "pointer" : "default",
                    fontSize: "2.8rem",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    transition: "all 0.2s",
                  }}
                >
                  <span>{opt.emoji}</span>
                  <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>{opt.label}</span>
                </motion.button>
              ))}
            </div>

            {selected !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: "'Fredoka One', cursive", color: isCorrect ? "#00F5D4" : "#FF3D9A", textAlign: "center", marginTop: 16, fontSize: "1.1rem" }}>
                {isCorrect ? `✨ Correct! +${Math.max(20, timeLeft * 8)} points!` : "❌ Not quite! Keep trying!"}
              </motion.p>
            )}
          </div>
        )}

        {gameState === "done" && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <div style={{ fontSize: "5rem", marginBottom: 16 }}>🏆</div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "#FFE033", marginBottom: 8 }}>Finished!</h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", marginBottom: 20 }}>Final Score: <span style={{ color: "#FFE033", fontFamily: "'Fredoka One', cursive", fontSize: "1.4rem" }}>{score}</span></p>
            <div style={{ background: "rgba(0,245,212,0.08)", border: "1px solid rgba(0,245,212,0.25)", borderRadius: 16, padding: "14px 18px", marginBottom: 20, textAlign: "left" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ fontSize: "1.5rem" }}>🧠</span>
                <div>
                  <p style={{ fontFamily: "'Fredoka One', cursive", color: "#00F5D4", fontSize: "0.9rem", marginBottom: 4 }}>AI Feedback</p>
                  <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.85rem" }}>
                    {score >= 500 ? "Incredible recognition skills! Your brain is a matching machine! 🌟" : score >= 300 ? "Great job! Your focus and recognition are improving every day! 💪" : "Good start! Matching skills get sharper with practice. Keep going! 🚀"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={startGame} style={{ fontFamily: "'Fredoka One', cursive", background: "linear-gradient(135deg, #FF3D9A, #9B5DE5)", color: "white", border: "none", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>🔄 Play Again</button>
              <button onClick={() => navigate("/games")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>🎮 Games</button>
              <button onClick={() => navigate("/dashboard")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(0,245,212,0.12)", border: "1px solid rgba(0,245,212,0.3)", color: "#00F5D4", borderRadius: 50, padding: "12px 28px", fontSize: "1rem", cursor: "pointer" }}>📊 Dashboard</button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
