import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

declare const Phaser: any;

const ROUNDS = 8;
const BASE_DISPLAY_TIME = 2800;
const BASE_SEQUENCE_START = 4;
const POINTS_CORRECT = 50;
const POINTS_WRONG = -15;
const POINTS_TIME_BONUS = 5;

class NumberSequenceScene extends Phaser.Scene {
  private round: number = 0;
  private sequence: number[] = [];
  private displayIndex: number = 0;
  private inputIndex: number = 0;
  private score: number = 0;
  private phase: "showing" | "input" | "feedback" = "showing";
  private numberButtons: Phaser.GameObjects.Container[] = [];
  private displayText!: Phaser.GameObjects.Text;
  private phaseText!: Phaser.GameObjects.Text;
  private progressDots: Phaser.GameObjects.Arc[] = [];
  private inputFeedback!: Phaser.GameObjects.Text;
  private timerBar!: Phaser.GameObjects.Rectangle;
  private timerBarBg!: Phaser.GameObjects.Rectangle;
  private timerEvent!: Phaser.Time.TimerEvent;
  private inputTimeLeft: number = 0;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  private onUpdate!: (score: number, round: number, phase: string) => void;
  private onRoundResult!: (correct: boolean, score: number) => void;
  private onGameOver!: (score: number) => void;

  constructor() { super({ key: "NumberSequenceScene" }); }

  init(data: any) {
    this.onUpdate = data.onUpdate;
    this.onRoundResult = data.onRoundResult;
    this.onGameOver = data.onGameOver;
  }

  create() {
    const { width, height } = this.scale;

    // Starfield
    for (let i = 0; i < 100; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, width), Phaser.Math.Between(0, height),
        Phaser.Math.FloatBetween(0.4, 1.8), 0xffffff, Phaser.Math.FloatBetween(0.1, 0.7)
      );
      this.tweens.add({ targets: star, alpha: 0.05, duration: Phaser.Math.Between(600, 2000), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 1200) });
    }

    const g = this.add.graphics();
    g.fillStyle(0xffffff); g.fillCircle(4, 4, 4);
    g.generateTexture("dot", 8, 8); g.destroy();

    this.particles = this.add.particles(0, 0, "dot", {
      speed: { min: 60, max: 180 }, scale: { start: 0.8, end: 0 },
      lifespan: 600, quantity: 0, blendMode: "ADD",
    });

    // ── Layout: divide screen into zones ─────────────────────────────────
    // Zone 1: Display area — top 40% of screen
    // Zone 2: Progress dots — around 52%
    // Zone 3: Feedback text — around 60%
    // Zone 4: Number pad — bottom 38%, fully contained
    const cx = width / 2;
    const displayY = height * 0.28; // moved up slightly

    this.phaseText = this.add.text(cx, displayY - 80, "", {
      fontFamily: "'Nunito', sans-serif", fontSize: "13px",
      color: "#9B5DE5", fontStyle: "bold",
    }).setOrigin(0.5).setAlpha(0.8);

    this.add.circle(cx, displayY, 70, 0x9b5de5, 0.18);
    this.add.circle(cx, displayY, 70, 0x9b5de5, 0).setStrokeStyle(2, 0x9b5de5, 0.5);

    this.displayText = this.add.text(cx, displayY, "", {
      fontFamily: "'Fredoka One', cursive", fontSize: "64px", color: "#ffffff",
    }).setOrigin(0.5);

    // Timer bar just below display circle
    this.timerBarBg = this.add.rectangle(cx, displayY + 90, 200, 5, 0xffffff, 0.1).setVisible(false);
    this.timerBar = this.add.rectangle(cx - 100, displayY + 90, 200, 5, 0x9b5de5, 0.9).setOrigin(0, 0.5).setVisible(false);

    // Input feedback
    this.inputFeedback = this.add.text(cx, height * 0.58, "", {
      fontFamily: "'Fredoka One', cursive", fontSize: "16px", color: "#00F5D4",
    }).setOrigin(0.5);

    // Build number pad — fully inside visible area
    this.buildNumberPad(width, height);

    this.progressDots = [];
    this.time.delayedCall(400, () => this.startRound());
  }

  private rebuildProgressDots(count: number, filledCount: number) {
    const { width, height } = this.scale;
    this.progressDots.forEach(d => d.destroy());
    this.progressDots = [];
    const spacing = Math.min(26, (width * 0.7) / count);
    const startX = width / 2 - ((count - 1) * spacing) / 2;
    const y = height * 0.50;
    for (let i = 0; i < count; i++) {
      const filled = i < filledCount;
      const dot = this.add.circle(startX + i * spacing, y, 7,
        filled ? 0x9b5de5 : 0xffffff, filled ? 0.9 : 0.2);
      this.progressDots.push(dot);
    }
  }

  private buildNumberPad(width: number, height: number) {
    this.numberButtons.forEach(c => c.destroy());
    this.numberButtons = [];

    const cols = 3;
    // Calculate button size that ensures all 3 rows fit in available space
    // Number pad occupies from 63% to 97% of height
    const padTop = height * 0.63;
    const padBottom = height * 0.97;
    const padHeight = padBottom - padTop;
    const padWidth = width * 0.75;

    const maxBtnByHeight = Math.floor((padHeight - 24) / 3) - 8; // 3 rows + 2 gaps
    const maxBtnByWidth = Math.floor(padWidth / cols) - 12;
    const btnSize = Math.min(58, maxBtnByHeight, maxBtnByWidth);
    const gap = Math.min(14, (padHeight - btnSize * 3) / 2 - 2);

    const totalW = cols * btnSize + (cols - 1) * gap;
    const startX = width / 2 - totalW / 2 + btnSize / 2;

    for (let i = 1; i <= 9; i++) {
      const col = (i - 1) % cols;
      const row = Math.floor((i - 1) / cols);
      const x = startX + col * (btnSize + gap);
      const y = padTop + btnSize / 2 + row * (btnSize + gap);

      const container = this.add.container(x, y);
      const bg = this.add.circle(0, 0, btnSize / 2, 0xffffff, 0.07);
      bg.setStrokeStyle(1.5, 0xffffff, 0.2);
      bg.setInteractive({ useHandCursor: true });

      const label = this.add.text(0, 0, `${i}`, {
        fontFamily: "'Fredoka One', cursive",
        fontSize: `${Math.round(btnSize * 0.42)}px`,
        color: "#ffffff",
      }).setOrigin(0.5);

      container.add([bg, label]);
      this.numberButtons.push(container);

      bg.on("pointerover", () => {
        this.tweens.add({ targets: bg, scaleX: 1.1, scaleY: 1.1, duration: 100 });
        bg.setFillStyle(0x9b5de5, 0.25);
      });
      bg.on("pointerout", () => {
        this.tweens.add({ targets: bg, scaleX: 1, scaleY: 1, duration: 100 });
        bg.setFillStyle(0xffffff, 0.07);
      });
      bg.on("pointerdown", () => this.handleInput(i, bg, label));
    }
  }

  private startRound() {
    if (this.round >= ROUNDS) { this.endGame(); return; }
    const seqLen = BASE_SEQUENCE_START + Math.floor(this.round / 2);
    this.sequence = Array.from({ length: seqLen }, () => Phaser.Math.Between(1, 9));
    this.displayIndex = 0;
    this.inputIndex = 0;
    this.phase = "showing";
    this.setButtonsEnabled(false);
    this.inputFeedback.setText("");
    this.timerBar.setVisible(false);
    this.timerBarBg.setVisible(false);
    this.rebuildProgressDots(seqLen, 0);
    this.phaseText.setText(`ROUND ${this.round + 1} / ${ROUNDS}  ·  MEMORIZE THE SEQUENCE`).setColor("#9B5DE5");
    this.onUpdate(this.score, this.round + 1, "showing");
    this.showNextNumber();
  }

  private showNextNumber() {
    if (this.displayIndex >= this.sequence.length) {
      this.time.delayedCall(500, () => this.startInputPhase());
      return;
    }
    const num = this.sequence[this.displayIndex];
    const displayTime = Math.max(800, BASE_DISPLAY_TIME - this.round * 180);
    this.displayText.setText(`${num}`);
    this.displayText.setAlpha(0).setScale(0.4);
    this.tweens.add({ targets: this.displayText, alpha: 1, scaleX: 1, scaleY: 1, duration: 220, ease: "Back.easeOut" });
    this.time.delayedCall(displayTime - 200, () => {
      this.tweens.add({ targets: this.displayText, alpha: 0, scaleX: 0.3, scaleY: 0.3, duration: 180, ease: "Power2", onComplete: () => {
        this.displayIndex++;
        this.showNextNumber();
      }});
    });
  }

  private startInputPhase() {
    this.phase = "input";
    this.displayText.setText("?").setAlpha(0.4).setScale(1);
    this.phaseText.setText("NOW TYPE THE SEQUENCE!").setColor("#FFE033");
    this.setButtonsEnabled(true);
    this.rebuildProgressDots(this.sequence.length, 0);
    this.onUpdate(this.score, this.round + 1, "input");
    const inputTime = Math.max(5, this.sequence.length * 3);
    this.inputTimeLeft = inputTime;
    this.timerBarBg.setVisible(true);
    this.timerBar.setVisible(true).setSize(200, 5);
    if (this.timerEvent) this.timerEvent.remove();
    this.timerEvent = this.time.addEvent({
      delay: 100, repeat: inputTime * 10 - 1,
      callback: () => {
        this.inputTimeLeft -= 0.1;
        const pct = this.inputTimeLeft / inputTime;
        this.timerBar.setSize(pct * 200, 5);
        const color = pct > 0.5 ? 0x9b5de5 : pct > 0.25 ? 0xffe033 : 0xff3d9a;
        this.timerBar.setFillStyle(color, 0.9);
        if (this.inputTimeLeft <= 0) this.handleTimeout();
      },
    });
  }

  private handleInput(num: number, bg: Phaser.GameObjects.Arc, label: Phaser.GameObjects.Text) {
    if (this.phase !== "input") return;
    const expected = this.sequence[this.inputIndex];
    if (num === expected) {
      bg.setFillStyle(0x00f5d4, 0.4); label.setColor("#00F5D4");
      this.time.delayedCall(200, () => { bg.setFillStyle(0xffffff, 0.07); label.setColor("#ffffff"); });
      this.inputIndex++;
      this.rebuildProgressDots(this.sequence.length, this.inputIndex);
      const { width, height } = this.scale;
      this.particles.setPosition(width / 2, height * 0.28);
      this.particles.setParticleTint(0x9b5de5);
      this.particles.explode(8);
      if (this.inputIndex >= this.sequence.length) {
        const timeBonus = Math.round(this.inputTimeLeft) * POINTS_TIME_BONUS;
        this.score += POINTS_CORRECT + timeBonus;
        this.timerEvent?.remove();
        this.showFeedback(true, timeBonus);
      }
    } else {
      bg.setFillStyle(0xff3d9a, 0.35); label.setColor("#FF3D9A");
      this.time.delayedCall(300, () => { bg.setFillStyle(0xffffff, 0.07); label.setColor("#ffffff"); });
      this.score = Math.max(0, this.score + POINTS_WRONG);
      this.timerEvent?.remove();
      this.showFeedback(false, 0);
    }
  }

  private handleTimeout() {
    if (this.phase !== "input") return;
    this.score = Math.max(0, this.score + POINTS_WRONG);
    this.showFeedback(false, 0);
  }

  private showFeedback(correct: boolean, bonus: number) {
    this.phase = "feedback";
    this.setButtonsEnabled(false);
    this.timerBar.setVisible(false);
    this.timerBarBg.setVisible(false);
    const msg = correct
      ? `✨ Correct! +${POINTS_CORRECT}${bonus > 0 ? ` + ${bonus} speed bonus!` : ""}`
      : `❌ Wrong! −${Math.abs(POINTS_WRONG)} pts`;
    this.inputFeedback.setText(msg).setColor(correct ? "#00F5D4" : "#FF3D9A").setAlpha(0);
    this.tweens.add({ targets: this.inputFeedback, alpha: 1, duration: 300 });
    if (!correct) {
      this.phaseText.setText(`Was: ${this.sequence.join(" → ")}`).setColor("rgba(255,255,255,0.5)");
    } else {
      this.phaseText.setText("🧠 Memory engaged!").setColor("#00F5D4");
    }
    this.onRoundResult(correct, this.score);
    this.onUpdate(this.score, this.round + 1, "feedback");
    this.round++;
    this.time.delayedCall(1600, () => {
      this.inputFeedback.setText("");
      this.displayText.setText("").setAlpha(1).setScale(1);
      this.startRound();
    });
  }

  private setButtonsEnabled(enabled: boolean) {
    this.numberButtons.forEach(container => {
      const bg = container.list[0] as Phaser.GameObjects.Arc;
      bg.setAlpha(enabled ? 1 : 0.35);
      if (enabled) bg.setInteractive({ useHandCursor: true });
      else bg.disableInteractive();
    });
  }

  private endGame() {
    this.time.delayedCall(300, () => this.onGameOver(this.score));
  }

  update() {}
}

// ── Types ─────────────────────────────────────────────────────────────────────
type GameState = "idle" | "playing" | "done";

interface FocusData {
  focusScore: number;
  level: string;
  levelEmoji: string;
  color: string;
  feedback: string;
  metrics: { accuracyRate: number; speedScore: number; improvementScore: number };
}

export function NumberSequencePage() {
  const { user, addSession } = useAuth();
  const navigate = useNavigate();
  const mountRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const sessionSaved = useRef(false);

  const [gameState, setGameState] = useState<GameState>("idle");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("showing");
  const [finalScore, setFinalScore] = useState(0);
  const [focusData, setFocusData] = useState<FocusData | null>(null);
  const [phaserReady, setPhaserReady] = useState(false);

  useEffect(() => {
    if ((window as any).Phaser) { setPhaserReady(true); return; }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/phaser@3.88.2/dist/phaser.min.js";
    script.onload = () => setPhaserReady(true);
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, []);

  useEffect(() => { if (!user) navigate("/login"); }, [user, navigate]);

  const startGame = () => {
    if (!phaserReady || !mountRef.current) return;
    sessionSaved.current = false;
    setScore(0); setRound(1); setPhase("showing"); setFocusData(null);
    setGameState("playing");
  };

  useEffect(() => {
    if (gameState !== "playing" || !phaserReady || !mountRef.current) return;
    if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; }
    const w = mountRef.current.clientWidth || 600;
    const h = mountRef.current.clientHeight || 550;
    const game = new Phaser.Game({
      type: Phaser.AUTO, width: w, height: h,
      backgroundColor: "#0A0A1A", parent: mountRef.current,
      scene: NumberSequenceScene,
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    });
    gameRef.current = game;
    game.events.once("ready", () => {
      game.scene.start("NumberSequenceScene", {
        onUpdate: (s: number, r: number, p: string) => { setScore(s); setRound(r); setPhase(p); },
        onRoundResult: (_correct: boolean, s: number) => { setScore(s); },
        onGameOver: async (s: number) => {
          setFinalScore(s);
          setGameState("done");
          if (!sessionSaved.current) {
            sessionSaved.current = true;
            const result = await addSession({ game: "Number Sequence", score: s, date: new Date().toISOString().split("T")[0] });
            if (result?.focusData) setFocusData(result.focusData);
          }
        },
      });
    });
    return () => { if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; } };
  }, [gameState, phaserReady]);

  const phaseLabel: Record<string, string> = {
    showing: "👀 Memorize!", input: "⌨️ Your Turn!", feedback: "💬 Result",
  };

  if (!user) return null;

  return (
    <div style={{ background: "#0A0A1A", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0,187,249,0.13) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,224,51,0.08) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* HUD */}
      {gameState === "playing" && (
        <div style={{ background: "rgba(10,10,26,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.4rem" }}>🔢</span>
            <span style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "1.1rem" }}>Number Sequence</span>
            <span style={{ fontSize: "0.7rem", background: "rgba(0,187,249,0.2)", border: "1px solid rgba(0,187,249,0.4)", borderRadius: 50, padding: "2px 10px", color: "#00BBF9", fontFamily: "'Nunito', sans-serif", fontWeight: 800 }}>PHASER.JS</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ background: "rgba(155,93,229,0.2)", border: "1px solid rgba(155,93,229,0.4)", borderRadius: 100, padding: "6px 16px", display: "flex", alignItems: "center", gap: 6 }}>
              <span>⭐</span>
              <span style={{ fontFamily: "'Fredoka One', cursive", color: "#FFE033", fontSize: "1rem" }}>{score}</span>
            </div>
            <div style={{ background: "rgba(0,187,249,0.15)", border: "1px solid rgba(0,187,249,0.35)", borderRadius: 100, padding: "6px 16px", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem" }}>Round</span>
              <span style={{ fontFamily: "'Fredoka One', cursive", color: "#00BBF9", fontSize: "1rem" }}>{round}/{ROUNDS}</span>
            </div>
            <div style={{ background: phase === "input" ? "rgba(255,224,51,0.15)" : "rgba(155,93,229,0.15)", border: `1px solid ${phase === "input" ? "rgba(255,224,51,0.4)" : "rgba(155,93,229,0.35)"}`, borderRadius: 100, padding: "6px 16px", color: phase === "input" ? "#FFE033" : "#9B5DE5", fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: "0.82rem", transition: "all 0.3s" }}>
              {phaseLabel[phase] || ""}
            </div>
            <button onClick={() => { if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; } setGameState("idle"); }}
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 100, padding: "6px 16px", color: "rgba(255,255,255,0.5)", fontFamily: "'Nunito', sans-serif", fontSize: "0.85rem", cursor: "pointer" }}>
              🚪 Quit
            </button>
          </div>
        </div>
      )}

      {/* Phaser canvas */}
      <div ref={mountRef} style={{ flex: 1, display: gameState === "playing" ? "block" : "none", minHeight: "calc(100vh - 60px)" }} />

      {/* Idle */}
      <AnimatePresence>
        {gameState === "idle" && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", zIndex: 1 }}>
            <div className="text-center max-w-md">
              <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} style={{ fontSize: "6rem", marginBottom: 20 }}>🔢</motion.div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(0,187,249,0.1)", border: "1px solid rgba(0,187,249,0.3)", borderRadius: 50, padding: "5px 16px", marginBottom: 20, color: "#00BBF9", fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: "11px", letterSpacing: 1 }}>
                ⚡ POWERED BY PHASER.JS
              </div>
              <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2.2rem", color: "white", marginBottom: 12 }}>Number Sequence</h2>
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", marginBottom: 8, fontSize: "0.95rem", lineHeight: 1.6 }}>
                Watch numbers flash on screen, then type them back <strong style={{ color: "#00BBF9" }}>in order</strong>.<br />
                Trains your <strong style={{ color: "#FFE033" }}>working memory</strong> and <strong style={{ color: "#9B5DE5" }}>sustained focus</strong>.
              </p>
              <ul style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.85rem", marginBottom: 32, listStyle: "none", padding: 0, lineHeight: 2 }}>
                <li>👀 Watch the sequence of numbers</li>
                <li>🔢 Click them back in the same order</li>
                <li>⚡ Correct + fast = <span style={{ color: "#00F5D4" }}>speed bonus!</span></li>
                <li>📈 Sequences get longer each round</li>
                <li>🏆 {ROUNDS} rounds · 🧠 Focus Score after game</li>
              </ul>
              <button onClick={startGame} disabled={!phaserReady}
                style={{ fontFamily: "'Fredoka One', cursive", background: phaserReady ? "linear-gradient(135deg, #00BBF9, #9B5DE5)" : "rgba(0,187,249,0.3)", color: "white", border: "none", borderRadius: 50, padding: "14px 44px", fontSize: "1.2rem", cursor: phaserReady ? "pointer" : "not-allowed", boxShadow: phaserReady ? "0 0 28px rgba(0,187,249,0.45)" : "none", transition: "all 0.3s" }}>
                {phaserReady ? "🚀 Start Game" : "⏳ Loading Phaser..."}
              </button>
              <div style={{ marginTop: 24 }}>
                <button onClick={() => navigate("/games")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", fontFamily: "'Nunito', sans-serif", fontSize: "0.85rem", cursor: "pointer" }}>
                  ← Back to Games
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {gameState === "done" && (
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 22 }}
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", zIndex: 1, overflowY: "auto" }}>
            <div className="text-center max-w-md w-full">
              <motion.div animate={{ rotate: [0, -12, 12, -12, 0], scale: [1, 1.2, 1] }} transition={{ duration: 0.9 }} style={{ fontSize: "4rem", marginBottom: 12 }}>🏆</motion.div>

              <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2rem", color: "#FFE033", marginBottom: 6 }}>All Rounds Done!</h2>
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", marginBottom: 20 }}>Your working memory got a solid workout!</p>

              {/* Score */}
              <div style={{ background: "rgba(0,187,249,0.1)", border: "1px solid rgba(0,187,249,0.3)", borderRadius: 20, padding: "18px", marginBottom: 16, textAlign: "center" }}>
                <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", marginBottom: 4 }}>FINAL SCORE</div>
                <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: "2.8rem", color: "#FFE033" }}>{finalScore}</div>
              </div>

              {/* Focus Score Card */}
              {focusData ? (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  style={{ background: `${focusData.color}12`, border: `1px solid ${focusData.color}35`, borderRadius: 20, padding: "18px 20px", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "1.4rem" }}>🧠</span>
                      <span style={{ fontFamily: "'Fredoka One', cursive", color: "white", fontSize: "0.95rem" }}>Focus Score</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.8rem", color: focusData.color }}>{focusData.focusScore}</span>
                      <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>/100</span>
                    </div>
                  </div>
                  {/* Score bar */}
                  <div style={{ height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 100, marginBottom: 10, overflow: "hidden" }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${focusData.focusScore}%` }} transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                      style={{ height: "100%", background: focusData.color, borderRadius: 100 }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    {[
                      { label: "Accuracy", value: focusData.metrics.accuracyRate },
                      { label: "Speed", value: focusData.metrics.speedScore },
                      { label: "Improvement", value: focusData.metrics.improvementScore },
                    ].map(m => (
                      <div key={m.label} style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "'Fredoka One', cursive", color: focusData.color, fontSize: "1rem" }}>{m.value}</div>
                        <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.4)", fontSize: "0.65rem" }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: "10px 12px" }}>
                    <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", fontSize: "0.8rem", lineHeight: 1.5 }}>
                      {focusData.levelEmoji} <strong style={{ color: focusData.color }}>{focusData.level}</strong> — {focusData.feedback}
                    </div>
                  </div>
                  <div style={{ marginTop: 8, fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.3)", fontSize: "0.65rem", textAlign: "center" }}>
                    Based on Conners' CPT-3 cognitive performance metrics
                  </div>
                </motion.div>
              ) : (
                <div style={{ background: "rgba(0,245,212,0.07)", border: "1px solid rgba(0,245,212,0.2)", borderRadius: 16, padding: "14px 18px", marginBottom: 16 }}>
                  <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.85rem" }}>
                    🧠 Connect to backend to see your Focus Score!
                  </p>
                </div>
              )}

              <div className="flex gap-3 justify-center flex-wrap">
                <button onClick={startGame} style={{ fontFamily: "'Fredoka One', cursive", background: "linear-gradient(135deg, #00BBF9, #9B5DE5)", color: "white", border: "none", borderRadius: 50, padding: "12px 24px", fontSize: "1rem", cursor: "pointer", boxShadow: "0 0 20px rgba(0,187,249,0.4)" }}>🔄 Play Again</button>
                <button onClick={() => navigate("/games")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.18)", color: "white", borderRadius: 50, padding: "12px 24px", fontSize: "1rem", cursor: "pointer" }}>🎮 All Games</button>
                <button onClick={() => navigate("/dashboard")} style={{ fontFamily: "'Fredoka One', cursive", background: "rgba(0,245,212,0.1)", border: "1px solid rgba(0,245,212,0.28)", color: "#00F5D4", borderRadius: 50, padding: "12px 24px", fontSize: "1rem", cursor: "pointer" }}>📊 Dashboard</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
