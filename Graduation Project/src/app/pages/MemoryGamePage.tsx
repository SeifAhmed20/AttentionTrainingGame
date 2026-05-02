import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

const EMOJI_PAIRS = ["🦊", "🐬", "🦄", "🌈", "🍕", "🎸", "🚀", "🌸"];

function createDeck() {
  const deck = [...EMOJI_PAIRS, ...EMOJI_PAIRS].map((emoji, i) => ({
    id: i,
    emoji,
    isFlipped: false,
    isMatched: false,
  }));
  // Shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

type Card = { id: number; emoji: string; isFlipped: boolean; isMatched: boolean };

type GameState = "idle" | "playing" | "won";

export function MemoryGamePage() {
  const { user, addSession } = useAuth();
  const navigate = useNavigate();

  const [gameState, setGameState] = useState<GameState>("idle");
  const [cards, setCards] = useState<Card[]>(createDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [lastMatch, setLastMatch] = useState<boolean | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionSaved = useRef(false);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => setTimeElapsed((t) => t + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState]);

  // Check win
  useEffect(() => {
    if (gameState === "playing" && cards.every((c) => c.isMatched)) {
      setGameState("won");
      if (!sessionSaved.current) {
        sessionSaved.current = true;
        const finalScore = Math.max(0, score);
        addSession({
          game: "Memory Cards",
          score: finalScore,
          date: new Date().toISOString().split("T")[0],
        });
      }
    }
  }, [cards, gameState, score, addSession]);

  const startGame = () => {
    setCards(createDeck());
    setFlipped([]);
    setScore(0);
    setAttempts(0);
    setTimeElapsed(0);
    setGameState("playing");
    setIsChecking(false);
    setLastMatch(null);
    sessionSaved.current = false;
  };

  const handleCardClick = useCallback((cardId: number) => {
    if (gameState !== "playing") return;
    if (isChecking) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    if (flipped.length === 2) return;

    const newFlipped = [...flipped, cardId];

    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c))
    );
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsChecking(true);
      setAttempts((a) => a + 1);
      const [first, second] = newFlipped;
      const cardA = cards.find((c) => c.id === first)!;
      const cardB = cards.find((c) => c.id === cardId)!;

      setTimeout(() => {
        if (cardA.emoji === cardB.emoji) {
          // Match!
          setLastMatch(true);
          setCards((prev) =>
            prev.map((c) =>
              c.id === first || c.id === second ? { ...c, isMatched: true, isFlipped: true } : c
            )
          );
          setScore((s) => s + 50);
        } else {
          // No match
          setLastMatch(false);
          setCards((prev) =>
            prev.map((c) =>
              c.id === first || c.id === second ? { ...c, isFlipped: false } : c
            )
          );
          setScore((s) => Math.max(0, s - 5));
        }
        setFlipped([]);
        setIsChecking(false);
        setTimeout(() => setLastMatch(null), 800);
      }, 900);
    }
  }, [cards, flipped, gameState, isChecking]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const matchedCount = cards.filter((c) => c.isMatched).length / 2;

  if (!user) return null;

  return (
    <div
      style={{ background: "#0A0A1A", minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* Fixed background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(155,93,229,0.15) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0,187,249,0.12) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* Top Bar */}
      <div
        style={{
          background: "rgba(10,10,26,0.9)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "12px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "1.4rem" }}>🃏</span>
          <span style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "1.1rem" }}>
            Memory Cards
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* Score */}
          <div
            style={{
              background: "rgba(155,93,229,0.2)",
              border: "1px solid rgba(155,93,229,0.4)",
              borderRadius: 100,
              padding: "6px 16px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: "1rem" }}>⭐</span>
            <span style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033", fontSize: "1rem" }}>
              {score}
            </span>
          </div>

          {/* Timer */}
          <div
            style={{
              background: "rgba(0,187,249,0.15)",
              border: "1px solid rgba(0,187,249,0.35)",
              borderRadius: 100,
              padding: "6px 16px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: "1rem" }}>⏱️</span>
            <span style={{ fontFamily: "'Fredoka One', cursive", color: "#00BBF9", fontSize: "1rem" }}>
              {formatTime(timeElapsed)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px", position: "relative", zIndex: 1 }}
      >
        {/* Idle state */}
        {gameState === "idle" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <div style={{ fontSize: "5rem", marginBottom: 16 }}>🃏</div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "white", marginBottom: 12 }}>
              Memory Cards
            </h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", marginBottom: 8, fontSize: "0.95rem" }}>
              Flip cards to find matching emoji pairs!
            </p>
            <ul style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.55)", fontSize: "0.85rem", marginBottom: 28, listStyle: "none", padding: 0 }}>
              <li>✅ Flip two cards at a time</li>
              <li>✅ Match a pair → +50 points</li>
              <li>✅ Wrong flip → −5 points</li>
              <li>✅ Match all 8 pairs to win!</li>
            </ul>
            <button
              onClick={startGame}
              style={{
                fontFamily: "'Fredoka One', cursive",
                background: "linear-gradient(135deg, #9B5DE5, #00BBF9)",
                color: "white",
                border: "none",
                borderRadius: 50,
                padding: "14px 40px",
                fontSize: "1.2rem",
                cursor: "pointer",
                boxShadow: "0 0 24px rgba(155,93,229,0.5)",
              }}
            >
              🚀 Start Game
            </button>
          </motion.div>
        )}

        {/* Won state */}
        {gameState === "won" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.8 }}
              style={{ fontSize: "5rem", marginBottom: 16 }}
            >
              🏆
            </motion.div>
            <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2.2rem", color: "#FFE033", marginBottom: 8 }}>
              You Won!!! 🎉
            </h2>
            <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", marginBottom: 6 }}>
              Amazing work! Your brain is incredible!
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
                margin: "20px 0",
              }}
            >
              {[
                { label: "Score", value: score, emoji: "⭐" },
                { label: "Attempts", value: attempts, emoji: "🎯" },
                { label: "Time", value: formatTime(timeElapsed), emoji: "⏱️" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 16,
                    padding: "16px 10px",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: "1.4rem", marginBottom: 4 }}>{stat.emoji}</div>
                  <div style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033", fontSize: "1.3rem" }}>
                    {stat.value}
                  </div>
                  <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Feedback */}
            <div
              style={{
                background: "rgba(0,245,212,0.08)",
                border: "1px solid rgba(0,245,212,0.25)",
                borderRadius: 16,
                padding: "16px 20px",
                marginBottom: 20,
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: "1.5rem" }}>🧠</span>
                <div>
                  <p style={{ fontFamily: "'Fredoka One', cursive", color: "#00F5D4", fontSize: "0.9rem", marginBottom: 4 }}>
                    AI Feedback
                  </p>
                  <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.85rem" }}>
                    {score >= 350
                      ? "WOW! You're a memory master! Your working memory is super strong. Keep up this amazing work! 🌟"
                      : score >= 250
                      ? "Great job! You showed excellent concentration. Each session your brain gets stronger! 💪"
                      : "Good effort! Memory training takes practice. You're building awesome brain skills! Keep going! 🚀"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={startGame}
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  background: "linear-gradient(135deg, #9B5DE5, #00BBF9)",
                  color: "white",
                  border: "none",
                  borderRadius: 50,
                  padding: "12px 28px",
                  fontSize: "1rem",
                  cursor: "pointer",
                  boxShadow: "0 0 20px rgba(155,93,229,0.4)",
                }}
              >
                🔄 Play Again
              </button>
              <button
                onClick={() => navigate("/games")}
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "white",
                  borderRadius: 50,
                  padding: "12px 28px",
                  fontSize: "1rem",
                  cursor: "pointer",
                }}
              >
                🎮 Other Games
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  background: "rgba(0,245,212,0.12)",
                  border: "1px solid rgba(0,245,212,0.3)",
                  color: "#00F5D4",
                  borderRadius: 50,
                  padding: "12px 28px",
                  fontSize: "1rem",
                  cursor: "pointer",
                }}
              >
                📊 Dashboard
              </button>
            </div>
          </motion.div>
        )}

        {/* Playing state */}
        {gameState === "playing" && (
          <div style={{ width: "100%", maxWidth: 600 }}>
            {/* Instructions bar */}
            <div
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                padding: "8px 16px",
                marginBottom: 16,
                textAlign: "center",
              }}
            >
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.55)", fontSize: "0.82rem" }}>
                Find all matching pairs! 🧠 Flip two cards at a time
              </p>
            </div>

            {/* Match feedback */}
            <AnimatePresence>
              {lastMatch !== null && (
                <motion.div
                  key={String(lastMatch)}
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{
                    background: lastMatch ? "rgba(0,245,212,0.15)" : "rgba(255,61,154,0.15)",
                    border: `1px solid ${lastMatch ? "rgba(0,245,212,0.4)" : "rgba(255,61,154,0.4)"}`,
                    borderRadius: 12,
                    padding: "8px 16px",
                    marginBottom: 12,
                    textAlign: "center",
                  }}
                >
                  <p style={{ fontFamily: "'Fredoka One', cursive", color: lastMatch ? "#00F5D4" : "#FF3D9A", fontSize: "1rem" }}>
                    {lastMatch ? "✨ Match! +50 points!" : "❌ Not a match! −5 points"}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Progress */}
            <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                {matchedCount}/8 pairs
              </span>
              <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 100, overflow: "hidden" }}>
                <motion.div
                  animate={{ width: `${(matchedCount / 8) * 100}%` }}
                  transition={{ duration: 0.4 }}
                  style={{
                    height: "100%",
                    background: "linear-gradient(90deg, #9B5DE5, #00F5D4)",
                    borderRadius: 100,
                  }}
                />
              </div>
              <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                {Math.round((matchedCount / 8) * 100)}%
              </span>
            </div>

            {/* Card Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "10px",
              }}
            >
              {cards.map((card) => (
                <motion.button
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  whileHover={!card.isFlipped && !card.isMatched ? { scale: 1.05 } : {}}
                  whileTap={!card.isFlipped && !card.isMatched ? { scale: 0.95 } : {}}
                  style={{
                    aspectRatio: "1",
                    borderRadius: 16,
                    border: card.isMatched
                      ? "2px solid rgba(0,245,212,0.6)"
                      : card.isFlipped
                      ? "2px solid rgba(155,93,229,0.6)"
                      : "2px solid rgba(255,255,255,0.12)",
                    background: card.isMatched
                      ? "rgba(0,245,212,0.12)"
                      : card.isFlipped
                      ? "rgba(155,93,229,0.2)"
                      : "rgba(255,255,255,0.06)",
                    cursor: card.isFlipped || card.isMatched || isChecking ? "default" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(1.2rem, 4vw, 2rem)",
                    transition: "all 0.2s",
                    boxShadow: card.isMatched ? "0 0 12px rgba(0,245,212,0.3)" : "none",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Card back pattern when face-down */}
                  {!card.isFlipped && !card.isMatched && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div
                        style={{
                          width: "60%",
                          height: "60%",
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, rgba(155,93,229,0.3), rgba(0,187,249,0.2))",
                          border: "1px solid rgba(155,93,229,0.2)",
                        }}
                      />
                    </div>
                  )}
                  <AnimatePresence mode="wait">
                    {(card.isFlipped || card.isMatched) && (
                      <motion.span
                        key="emoji"
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        {card.emoji}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
            </div>

            {/* Bottom Bar */}
            <div
              style={{
                marginTop: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 100,
                  padding: "8px 18px",
                }}
              >
                <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", fontSize: "0.85rem" }}>
                  🎯 Attempts:{" "}
                  <span style={{ color: "white", fontWeight: 700 }}>{attempts}</span>
                </span>
              </div>
              <button
                onClick={() => navigate("/games")}
                style={{
                  fontFamily: "'Nunito', sans-serif",
                  background: "rgba(255,61,154,0.12)",
                  border: "1px solid rgba(255,61,154,0.3)",
                  color: "#FF3D9A",
                  borderRadius: 100,
                  padding: "8px 20px",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                🚪 Quit Game
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
