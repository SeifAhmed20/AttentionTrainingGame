import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import Phaser from "phaser";

// ── Game constants ────────────────────────────────────────────────────────────
const GAME_DURATION = 45; // seconds
const INITIAL_SPAWN_DELAY = 1200; // ms between targets at start
const MIN_SPAWN_DELAY = 400;
const TARGET_LIFETIME = 2200; // ms before a target disappears
const MIN_TARGET_LIFETIME = 1100;
const POINTS_HIT = 10;
const POINTS_MISS = -5;

// ── Colour palette matching the app theme ────────────────────────────────────
const NEON_COLORS = [
  0x9b5de5, 0x00bbf9, 0xff3d9a, 0xffe033, 0x00f5d4, 0xff6b35,
];

// ── Phaser Scene ──────────────────────────────────────────────────────────────
class RapidTapScene extends Phaser.Scene {
  private targets: Phaser.GameObjects.Container[] = [];
  private score: number = 0;
  private misses: number = 0;
  private timeLeft: number = GAME_DURATION;
  private spawnDelay: number = INITIAL_SPAWN_DELAY;
  private spawnTimer!: Phaser.Time.TimerEvent;
  private countdownTimer!: Phaser.Time.TimerEvent;
  private onScoreUpdate!: (
    score: number,
    misses: number,
    timeLeft: number,
  ) => void;
  private onGameOver!: (score: number, misses: number) => void;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super({ key: "RapidTapScene" });
  }

  init(data: {
    onScoreUpdate: (score: number, misses: number, timeLeft: number) => void;
    onGameOver: (score: number, misses: number) => void;
  }) {
    this.onScoreUpdate = data.onScoreUpdate;
    this.onGameOver = data.onGameOver;
  }

  preload() {
    // We draw everything with Phaser Graphics — no external assets needed
  }

  create() {
    const { width, height } = this.scale;

    // Starfield background
    for (let i = 0; i < 120; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const r = Phaser.Math.FloatBetween(0.5, 2);
      const alpha = Phaser.Math.FloatBetween(0.2, 0.9);
      const star = this.add.circle(x, y, r, 0xffffff, alpha);
      this.tweens.add({
        targets: star,
        alpha: { from: alpha, to: 0.1 },
        duration: Phaser.Math.Between(800, 2500),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        delay: Phaser.Math.Between(0, 1500),
      });
    }

    // Particle emitter for hit effect
    const gfx = this.add.graphics();
    gfx.fillStyle(0xffffff);
    gfx.fillCircle(4, 4, 4);
    gfx.generateTexture("particle", 8, 8);
    gfx.destroy();

    this.particles = this.add.particles(0, 0, "particle", {
      speed: { min: 80, max: 220 },
      scale: { start: 1, end: 0 },
      lifespan: 500,
      quantity: 0,
      blendMode: "ADD",
    });

    // Start timers
    this.startSpawning();
    this.startCountdown();
  }

  private startCountdown() {
    this.countdownTimer = this.time.addEvent({
      delay: 1000,
      repeat: GAME_DURATION - 1,
      callback: () => {
        this.timeLeft -= 1;
        // Speed up spawning over time
        const progress = 1 - this.timeLeft / GAME_DURATION;
        this.spawnDelay = Math.max(
          MIN_SPAWN_DELAY,
          INITIAL_SPAWN_DELAY -
            progress * (INITIAL_SPAWN_DELAY - MIN_SPAWN_DELAY),
        );
        this.onScoreUpdate(this.score, this.misses, this.timeLeft);
        if (this.timeLeft <= 0) {
          this.endGame();
        }
      },
    });
  }

  private startSpawning() {
    this.spawnTimer = this.time.addEvent({
      delay: this.spawnDelay,
      loop: true,
      callback: () => {
        if (this.timeLeft > 0) {
          this.spawnTarget();
          // Update delay dynamically
          this.spawnTimer.delay = this.spawnDelay;
        }
      },
    });
  }

  private spawnTarget() {
    const { width, height } = this.scale;
    const margin = 60;
    const x = Phaser.Math.Between(margin, width - margin);
    const y = Phaser.Math.Between(margin + 40, height - margin);

    const color = Phaser.Utils.Array.GetRandom(NEON_COLORS);
    const radius = Phaser.Math.Between(28, 44);

    // Compute lifetime — shrinks as game progresses
    const progress = 1 - this.timeLeft / GAME_DURATION;
    const lifetime = Math.max(
      MIN_TARGET_LIFETIME,
      TARGET_LIFETIME - progress * (TARGET_LIFETIME - MIN_TARGET_LIFETIME),
    );

    // Container holds circle + emoji + shrink ring
    const container = this.add.container(x, y);

    // Outer glow ring
    const glow = this.add.circle(0, 0, radius + 8, color, 0.18);
    container.add(glow);

    // Main circle
    const circle = this.add.circle(0, 0, radius, color, 0.95);
    container.add(circle);

    // Emoji text (target icon)
    const emojis = ["🎯", "⭐", "💥", "🔥", "⚡", "💫"];
    const emoji = this.add
      .text(0, 0, Phaser.Utils.Array.GetRandom(emojis), {
        fontSize: `${Math.round(radius * 0.9)}px`,
      })
      .setOrigin(0.5);
    container.add(emoji);

    // Shrinking timer arc using graphics
    const arcGfx = this.add.graphics();
    container.add(arcGfx);

    // Pop-in tween
    container.setScale(0);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 180,
      ease: "Back.easeOut",
    });

    // Pulse glow
    this.tweens.add({
      targets: glow,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0.35,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Shrink arc countdown
    let elapsed = 0;
    const arcUpdate = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        elapsed += 16;
        const pct = 1 - elapsed / lifetime;
        arcGfx.clear();
        arcGfx.lineStyle(4, color, 0.8);
        arcGfx.beginPath();
        arcGfx.arc(
          0,
          0,
          radius + 4,
          -Math.PI / 2,
          -Math.PI / 2 + pct * Math.PI * 2,
          false,
        );
        arcGfx.strokePath();
      },
    });

    // Make interactive
    circle.setInteractive({ useHandCursor: true });
    circle.on("pointerdown", () => {
      if (!this.targets.includes(container)) return;
      this.handleHit(container, arcUpdate, x, y, color);
    });
    // Also make emoji interactive
    emoji.setInteractive({ useHandCursor: true });
    emoji.on("pointerdown", () => {
      if (!this.targets.includes(container)) return;
      this.handleHit(container, arcUpdate, x, y, color);
    });

    // Auto-destroy after lifetime (miss)
    this.time.delayedCall(lifetime, () => {
      if (this.targets.includes(container)) {
        this.handleMiss(container, arcUpdate);
      }
    });

    this.targets.push(container);
  }

  private handleHit(
    container: Phaser.GameObjects.Container,
    arcTimer: Phaser.Time.TimerEvent,
    x: number,
    y: number,
    color: number,
  ) {
    // Remove from active targets
    this.targets = this.targets.filter((t) => t !== container);
    arcTimer.remove();

    // Score
    this.score += POINTS_HIT;
    this.onScoreUpdate(this.score, this.misses, this.timeLeft);

    // Burst particles
    this.particles.setPosition(x, y);
    this.particles.setParticleTint(color);
    this.particles.explode(18);

    // Score popup
    const popup = this.add
      .text(x, y - 30, `+${POINTS_HIT}`, {
        fontFamily: "'Fredoka One', cursive",
        fontSize: "22px",
        color: "#00F5D4",
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: popup,
      y: y - 80,
      alpha: 0,
      duration: 700,
      ease: "Power2",
      onComplete: () => popup.destroy(),
    });

    // Pop-out and destroy
    this.tweens.add({
      targets: container,
      scale: 1.4,
      alpha: 0,
      duration: 200,
      ease: "Power2",
      onComplete: () => container.destroy(),
    });
  }

  private handleMiss(
    container: Phaser.GameObjects.Container,
    arcTimer: Phaser.Time.TimerEvent,
  ) {
    this.targets = this.targets.filter((t) => t !== container);
    arcTimer.remove();
    this.misses += 1;
    this.score = Math.max(0, this.score + POINTS_MISS);
    this.onScoreUpdate(this.score, this.misses, this.timeLeft);

    // Fade out
    this.tweens.add({
      targets: container,
      scale: 0.3,
      alpha: 0,
      duration: 300,
      ease: "Power2",
      onComplete: () => container.destroy(),
    });
  }

  private endGame() {
    this.spawnTimer.remove();
    this.countdownTimer.remove();
    // Clear remaining targets
    this.targets.forEach((t) => {
      this.tweens.add({
        targets: t,
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => t.destroy(),
      });
    });
    this.targets = [];
    this.time.delayedCall(400, () => {
      this.onGameOver(this.score, this.misses);
    });
  }

  update() {}
}

// ── React Page Component ──────────────────────────────────────────────────────
type GameState = "idle" | "playing" | "done";

export function RapidTapPage() {
  const { user, addSession } = useAuth();
  const navigate = useNavigate();
  const mountRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const sessionSaved = useRef(false);

  const [gameState, setGameState] = useState<GameState>("idle");
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [finalScore, setFinalScore] = useState(0);
  const [finalMisses, setFinalMisses] = useState(0);
  const [phaserReady, setPhaserReady] = useState(false);

  // Inject Phaser from CDN
  useEffect(() => {
    if ((window as any).Phaser) {
      setPhaserReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/phaser@3.88.2/dist/phaser.min.js";
    script.onload = () => setPhaserReady(true);
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const startGame = () => {
    if (!phaserReady || !mountRef.current) return;
    sessionSaved.current = false;
    setScore(0);
    setMisses(0);
    setTimeLeft(GAME_DURATION);
    setGameState("playing");
  };

  // Launch Phaser when playing
  useEffect(() => {
    if (gameState !== "playing" || !phaserReady || !mountRef.current) return;

    // Destroy previous instance
    if (gameRef.current) {
      gameRef.current.destroy(true);
      gameRef.current = null;
    }

    const w = mountRef.current.clientWidth || 600;
    const h = mountRef.current.clientHeight || 500;

    const config = {
      type: Phaser.AUTO,
      width: w,
      height: h,
      backgroundColor: "#0A0A1A",
      parent: mountRef.current,
      scene: RapidTapScene,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    game.events.once("ready", () => {
      game.scene.start("RapidTapScene", {
        onScoreUpdate: (s: number, m: number, t: number) => {
          setScore(s);
          setMisses(m);
          setTimeLeft(t);
        },
        onGameOver: (s: number, m: number) => {
          setFinalScore(s);
          setFinalMisses(m);
          setGameState("done");
          if (!sessionSaved.current) {
            sessionSaved.current = true;
            addSession({
              game: "Rapid Tap Target",
              score: s,
              date: new Date().toISOString().split("T")[0],
            });
          }
        },
      });
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [gameState, phaserReady]);

  const getAIFeedback = (s: number, m: number) => {
    const accuracy =
      s > 0 ? Math.round((s / (s + m * Math.abs(POINTS_MISS))) * 100) : 0;
    if (s >= 200)
      return "🌟 Outstanding reaction speed! Your impulse control is razor-sharp — a true ADHD superpower when trained!";
    if (s >= 120)
      return "💪 Great focus! You're building excellent reaction time. Each session your brain gets faster and more precise!";
    if (m > 10)
      return "🎯 Keep working on waiting for the right target! Impulse control improves with practice — you've got this!";
    return "🚀 Good start! Rapid targeting trains both reaction speed and inhibition. Keep playing daily for best results!";
  };

  if (!user) return null;

  return (
    <div
      style={{
        background: "#0A0A1A",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(155,93,229,0.15) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,107,53,0.12) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      {/* Top HUD bar — shown while playing */}
      {gameState === "playing" && (
        <div
          style={{
            background: "rgba(10,10,26,0.92)",
            backdropFilter: "blur(16px)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            padding: "10px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 50,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.4rem" }}>🎯</span>
            <span
              style={{
                fontFamily: "'Fredoka One', cursive",
                color: "white",
                fontSize: "1.1rem",
              }}
            >
              Rapid Tap Target
            </span>
            <span
              style={{
                fontSize: "0.7rem",
                background: "rgba(155,93,229,0.2)",
                border: "1px solid rgba(155,93,229,0.4)",
                borderRadius: 50,
                padding: "2px 10px",
                color: "#9B5DE5",
                fontFamily: "'Nunito', sans-serif",
                fontWeight: 800,
              }}
            >
              PHASER.JS
            </span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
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
              <span>⭐</span>
              <span
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  color: "#FFE033",
                  fontSize: "1rem",
                }}
              >
                {score}
              </span>
            </div>
            {/* Misses */}
            <div
              style={{
                background: "rgba(255,61,154,0.15)",
                border: "1px solid rgba(255,61,154,0.35)",
                borderRadius: 100,
                padding: "6px 16px",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>❌</span>
              <span
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  color: "#FF3D9A",
                  fontSize: "1rem",
                }}
              >
                {misses}
              </span>
            </div>
            {/* Timer */}
            <div
              style={{
                background:
                  timeLeft <= 10
                    ? "rgba(255,61,154,0.2)"
                    : "rgba(0,187,249,0.15)",
                border: `1px solid ${timeLeft <= 10 ? "rgba(255,61,154,0.4)" : "rgba(0,187,249,0.35)"}`,
                borderRadius: 100,
                padding: "6px 16px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.3s",
              }}
            >
              <span>⏱️</span>
              <span
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  color: timeLeft <= 10 ? "#FF3D9A" : "#00BBF9",
                  fontSize: "1rem",
                }}
              >
                {timeLeft}s
              </span>
            </div>
            {/* Quit */}
            <button
              onClick={() => {
                if (gameRef.current) {
                  gameRef.current.destroy(true);
                  gameRef.current = null;
                }
                setGameState("idle");
              }}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 100,
                padding: "6px 16px",
                color: "rgba(255,255,255,0.5)",
                fontFamily: "'Nunito', sans-serif",
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              🚪 Quit
            </button>
          </div>
        </div>
      )}

      {/* Phaser canvas mount */}
      <div
        ref={mountRef}
        style={{
          flex: 1,
          display: gameState === "playing" ? "block" : "none",
          minHeight: "calc(100vh - 60px)",
          cursor: "crosshair",
        }}
      />

      {/* Idle screen */}
      <AnimatePresence>
        {gameState === "idle" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div className="text-center max-w-md">
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ fontSize: "6rem", marginBottom: 20 }}
              >
                🎯
              </motion.div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: "rgba(155,93,229,0.12)",
                  border: "1px solid rgba(155,93,229,0.3)",
                  borderRadius: 50,
                  padding: "5px 16px",
                  marginBottom: 20,
                  color: "#9B5DE5",
                  fontFamily: "'Nunito', sans-serif",
                  fontWeight: 800,
                  fontSize: "11px",
                  letterSpacing: 1,
                }}
              >
                ⚡ POWERED BY PHASER.JS
              </div>

              <h2
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  fontSize: "2.2rem",
                  color: "white",
                  marginBottom: 12,
                }}
              >
                Rapid Tap Target
              </h2>
              <p
                style={{
                  fontFamily: "'Nunito', sans-serif",
                  color: "rgba(255,255,255,0.65)",
                  marginBottom: 8,
                  fontSize: "0.95rem",
                  lineHeight: 1.6,
                }}
              >
                Tap the glowing targets before they disappear!
                <br />
                Train your{" "}
                <strong style={{ color: "#9B5DE5" }}>
                  reaction speed
                </strong> and{" "}
                <strong style={{ color: "#00BBF9" }}>impulse control</strong>.
              </p>

              <ul
                style={{
                  fontFamily: "'Nunito', sans-serif",
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "0.85rem",
                  marginBottom: 32,
                  listStyle: "none",
                  padding: 0,
                  lineHeight: 2,
                }}
              >
                <li>
                  🎯 Hit a target →{" "}
                  <span style={{ color: "#00F5D4" }}>+{POINTS_HIT} points</span>
                </li>
                <li>
                  💨 Miss a target →{" "}
                  <span style={{ color: "#FF3D9A" }}>{POINTS_MISS} points</span>
                </li>
                <li>⏱️ {GAME_DURATION} seconds — targets get faster!</li>
                <li>🚀 Tap as many as you can!</li>
              </ul>

              <button
                onClick={startGame}
                disabled={!phaserReady}
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  background: phaserReady
                    ? "linear-gradient(135deg, #9B5DE5, #FF3D9A)"
                    : "rgba(155,93,229,0.3)",
                  color: "white",
                  border: "none",
                  borderRadius: 50,
                  padding: "14px 44px",
                  fontSize: "1.2rem",
                  cursor: phaserReady ? "pointer" : "not-allowed",
                  boxShadow: phaserReady
                    ? "0 0 28px rgba(155,93,229,0.5)"
                    : "none",
                  transition: "all 0.3s",
                }}
              >
                {phaserReady ? "🚀 Start Game" : "⏳ Loading Phaser..."}
              </button>

              <div style={{ marginTop: 24 }}>
                <button
                  onClick={() => navigate("/games")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.3)",
                    fontFamily: "'Nunito', sans-serif",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  ← Back to Games
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results screen */}
      <AnimatePresence>
        {gameState === "done" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div className="text-center max-w-md w-full">
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8 }}
                style={{ fontSize: "5rem", marginBottom: 16 }}
              >
                🏆
              </motion.div>

              <h2
                style={{
                  fontFamily: "'Fredoka One', cursive",
                  fontSize: "2.2rem",
                  color: "#FFE033",
                  marginBottom: 8,
                }}
              >
                Time's Up!
              </h2>
              <p
                style={{
                  fontFamily: "'Nunito', sans-serif",
                  color: "rgba(255,255,255,0.6)",
                  marginBottom: 24,
                }}
              >
                Great reaction training session!
              </p>

              {/* Stats grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 12,
                  marginBottom: 20,
                }}
              >
                {[
                  {
                    label: "Final Score",
                    value: finalScore,
                    emoji: "⭐",
                    color: "#FFE033",
                  },
                  {
                    label: "Targets Hit",
                    value: Math.round(finalScore / POINTS_HIT),
                    emoji: "🎯",
                    color: "#00F5D4",
                  },
                  {
                    label: "Missed",
                    value: finalMisses,
                    emoji: "💨",
                    color: "#FF3D9A",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 16,
                      padding: "16px 10px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "1.4rem", marginBottom: 4 }}>
                      {stat.emoji}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Fredoka One', cursive",
                        color: stat.color,
                        fontSize: "1.4rem",
                      }}
                    >
                      {stat.value}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Nunito', sans-serif",
                        color: "rgba(255,255,255,0.45)",
                        fontSize: "0.72rem",
                        marginTop: 2,
                      }}
                    >
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Feedback */}
              <div
                style={{
                  background: "rgba(0,245,212,0.07)",
                  border: "1px solid rgba(0,245,212,0.2)",
                  borderRadius: 16,
                  padding: "16px 20px",
                  marginBottom: 24,
                  textAlign: "left",
                }}
              >
                <div
                  style={{ display: "flex", gap: 10, alignItems: "flex-start" }}
                >
                  <span style={{ fontSize: "1.5rem" }}>🧠</span>
                  <div>
                    <p
                      style={{
                        fontFamily: "'Fredoka One', cursive",
                        color: "#00F5D4",
                        fontSize: "0.9rem",
                        marginBottom: 4,
                      }}
                    >
                      AI Coach Feedback
                    </p>
                    <p
                      style={{
                        fontFamily: "'Nunito', sans-serif",
                        color: "rgba(255,255,255,0.7)",
                        fontSize: "0.85rem",
                        lineHeight: 1.6,
                      }}
                    >
                      {getAIFeedback(finalScore, finalMisses)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={startGame}
                  style={{
                    fontFamily: "'Fredoka One', cursive",
                    background: "linear-gradient(135deg, #9B5DE5, #FF3D9A)",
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
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    color: "white",
                    borderRadius: 50,
                    padding: "12px 28px",
                    fontSize: "1rem",
                    cursor: "pointer",
                  }}
                >
                  🎮 All Games
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  style={{
                    fontFamily: "'Fredoka One', cursive",
                    background: "rgba(0,245,212,0.1)",
                    border: "1px solid rgba(0,245,212,0.28)",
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
