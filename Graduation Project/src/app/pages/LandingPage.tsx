import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Zap, Brain, Trophy, CheckCircle } from "lucide-react";

const floatingEmojis = ["🧠", "🎮", "🏆", "🎯", "⭐", "💡", "🚀", "🌟"];

const gameCards = [
  {
    emoji: "🃏",
    name: "Memory Cards",
    skill: "Working Memory",
    desc: "Flip cards and find matching pairs! Train your brain to remember patterns and positions.",
    color: "#9B5DE5",
    gradient: "linear-gradient(135deg, rgba(155,93,229,0.3), rgba(0,187,249,0.15))",
    border: "rgba(155,93,229,0.4)",
    difficulty: "⭐ Easy",
  },
  {
    emoji: "🔍",
    name: "Find the Odd One Out",
    skill: "Visual Attention",
    desc: "Spot the one that doesn't belong! Sharpen your focus and visual scanning skills.",
    color: "#FF6B35",
    gradient: "linear-gradient(135deg, rgba(255,107,53,0.3), rgba(255,227,51,0.15))",
    border: "rgba(255,107,53,0.4)",
    difficulty: "⭐⭐ Medium",
  },
  {
    emoji: "🔊",
    name: "Sound & Image Matching",
    skill: "Recognition & Focus",
    desc: "Match sounds to images and boost your multi-sensory attention and recognition speed.",
    color: "#FF3D9A",
    gradient: "linear-gradient(135deg, rgba(255,61,154,0.3), rgba(155,93,229,0.15))",
    border: "rgba(255,61,154,0.4)",
    difficulty: "⭐⭐⭐ Hard",
  },
];

const steps = [
  { icon: "👤", title: "Create Your Account", desc: "Sign up for free in seconds. No payment needed, ever." },
  { icon: "🎮", title: "Pick a Game", desc: "Choose from 3 brain-training games designed for ADHD." },
  { icon: "⏱️", title: "Play for 5 Minutes", desc: "Short, fun sessions that fit into any schedule." },
  { icon: "📈", title: "Track Your Progress", desc: "Watch your scores grow and celebrate every win!" },
];

const whyPoints = [
  "Designed specifically for ADHD brains",
  "Short 5-minute sessions — no overwhelm",
  "Immediate visual feedback on every action",
  "Encouraging, never critical",
  "100% free, no ads, no distractions",
  "Built with kids and teens in mind",
];

export function LandingPage() {
  return (
    <div style={{ background: "#0A0A1A", color: "white", overflowX: "hidden" }}>
      {/* Floating background emojis */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        {floatingEmojis.map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl opacity-10 select-none"
            style={{
              left: `${(i * 13 + 5) % 95}%`,
              top: `${(i * 17 + 10) % 90}%`,
            }}
            animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: "easeInOut" }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 px-4" style={{ zIndex: 1 }}>
        {/* Glow blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(155,93,229,0.25) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,187,249,0.2) 0%, transparent 70%)", filter: "blur(40px)" }} />

        <div className="max-w-5xl mx-auto text-center py-20">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-6">🧠</div>
            <h1
              style={{
                fontFamily: "'Fredoka One', cursive",
                fontSize: "clamp(2.5rem, 7vw, 5rem)",
                lineHeight: 1.1,
                background: "linear-gradient(135deg, #FFE033, #FF6B35, #FF3D9A)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
              className="mb-6"
            >
              Attention Training Game
              <br />
              <span style={{ WebkitTextFillColor: "white" }}>for ADHD</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{
              fontFamily: "'Nunito', sans-serif",
              color: "rgba(255,255,255,0.7)",
              fontSize: "clamp(1rem, 2.5vw, 1.3rem)",
              maxWidth: 600,
              margin: "0 auto 2.5rem",
            }}
          >
            Short, fun web-based games to improve attention and concentration —
            perfect as quick daily exercises 🎯
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <Link
              to="/register"
              style={{
                fontFamily: "'Fredoka One', cursive",
                background: "linear-gradient(135deg, #FFE033, #FF6B35)",
                color: "#0A0A1A",
                fontSize: "1.2rem",
                padding: "14px 36px",
                borderRadius: "50px",
                boxShadow: "0 0 30px rgba(255,224,51,0.4)",
              }}
              className="hover:opacity-90 transition-all hover:scale-105 flex items-center gap-2"
            >
              🚀 Start Training Free
            </Link>
            <a
              href="#games"
              style={{
                fontFamily: "'Fredoka One', cursive",
                border: "2px solid rgba(0,187,249,0.6)",
                color: "#00BBF9",
                fontSize: "1.1rem",
                padding: "13px 32px",
                borderRadius: "50px",
                background: "rgba(0,187,249,0.08)",
              }}
              className="hover:bg-cyan-500/15 transition-all hover:scale-105 flex items-center gap-2"
            >
              🎮 See the Games
            </a>
          </motion.div>

          {/* Stat Counters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            {[
              { value: "3", label: "Brain Games", icon: "🎮" },
              { value: "5 min", label: "Per Session", icon: "⏱️" },
              { value: "100%", label: "Free Forever", icon: "🎁" },
            ].map((stat, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 20,
                  padding: "16px 28px",
                  backdropFilter: "blur(10px)",
                  minWidth: 140,
                }}
                className="text-center"
              >
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.8rem", color: "#FFE033" }}>
                  {stat.value}
                </div>
                <div style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", fontSize: "0.9rem" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Game Cards Section */}
      <section id="games" className="relative py-20 px-4" style={{ zIndex: 1 }}>
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", textAlign: "center" }}
            className="mb-4"
          >
            🎮 Our Brain Games
          </motion.h2>
          <p
            style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", textAlign: "center" }}
            className="mb-12"
          >
            Each game targets a different attention skill — all designed for ADHD brains!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gameCards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.03, y: -5 }}
                style={{
                  background: card.gradient,
                  border: `1px solid ${card.border}`,
                  borderRadius: 24,
                  padding: "28px 24px",
                  backdropFilter: "blur(10px)",
                  cursor: "pointer",
                }}
              >
                <div className="text-5xl mb-4">{card.emoji}</div>
                <div
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    fontSize: "0.75rem",
                    background: `rgba(${card.color === "#9B5DE5" ? "155,93,229" : card.color === "#FF6B35" ? "255,107,53" : "255,61,154"},0.25)`,
                    color: card.color,
                    border: `1px solid ${card.border}`,
                    borderRadius: 100,
                    padding: "3px 12px",
                    display: "inline-block",
                    marginBottom: 10,
                  }}
                >
                  {card.skill}
                </div>
                <h3
                  style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.4rem", color: "white", marginBottom: 8 }}
                >
                  {card.name}
                </h3>
                <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: "0.9rem", marginBottom: 16 }}>
                  {card.desc}
                </p>
                <div className="flex items-center justify-between">
                  <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.5)", fontSize: "0.8rem" }}>
                    {card.difficulty}
                  </span>
                  <Link
                    to="/register"
                    style={{
                      fontFamily: "'Nunito', sans-serif",
                      background: card.color,
                      color: "white",
                      borderRadius: 100,
                      padding: "6px 18px",
                      fontSize: "0.85rem",
                    }}
                    className="hover:opacity-90 transition-all flex items-center gap-1"
                  >
                    Play <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4" style={{ zIndex: 1, position: "relative" }}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, rgba(155,93,229,0.08) 0%, transparent 70%)" }}
        />
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", textAlign: "center" }}
            className="mb-4"
          >
            ❓ How It Works
          </motion.h2>
          <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", textAlign: "center" }} className="mb-14">
            Getting started is super easy — only 4 steps!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                viewport={{ once: true }}
                className="text-center relative"
              >
                {i < steps.length - 1 && (
                  <div
                    className="hidden lg:block absolute top-8 right-0 w-full h-px"
                    style={{ background: "linear-gradient(90deg, rgba(155,93,229,0.4), transparent)", left: "60%" }}
                  />
                )}
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(155,93,229,0.3), rgba(0,187,249,0.2))",
                    border: "2px solid rgba(155,93,229,0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.8rem",
                    margin: "0 auto 16px",
                  }}
                >
                  {step.icon}
                </div>
                <div
                  style={{
                    fontFamily: "'Nunito', sans-serif",
                    fontSize: "0.75rem",
                    color: "#9B5DE5",
                    marginBottom: 4,
                  }}
                >
                  Step {i + 1}
                </div>
                <h3
                  style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1.1rem", color: "white", marginBottom: 8 }}
                >
                  {step.title}
                </h3>
                <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.6)", fontSize: "0.85rem" }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Section */}
      <section id="about" className="py-20 px-4" style={{ zIndex: 1, position: "relative" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2
                style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
                className="mb-6"
              >
                🌟 Why Choose Us?
              </h2>
              <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.65)", fontSize: "1rem" }} className="mb-8">
                We built Attention Training Game with one mission: to make brain training genuinely fun for kids and teens with ADHD — not another chore.
              </p>
              <div className="flex flex-col gap-3">
                {whyPoints.map((point, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    viewport={{ once: true }}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle size={20} style={{ color: "#00F5D4", flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.8)" }}>
                      {point}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: <Brain size={28} />, label: "Science-Backed", color: "#9B5DE5" },
                { icon: <Zap size={28} />, label: "Instant Feedback", color: "#FFE033" },
                { icon: <Trophy size={28} />, label: "Reward System", color: "#FF6B35" },
                { icon: "🎯", label: "ADHD Focused", color: "#00BBF9", isEmoji: true },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: `1px solid ${item.color}40`,
                    borderRadius: 20,
                    padding: "24px 20px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{ color: item.color, display: "flex", justifyContent: "center", marginBottom: 12, fontSize: "1.8rem" }}
                  >
                    {item.isEmoji ? item.icon : item.icon}
                  </div>
                  <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: "1rem", color: "white" }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-20 px-4" style={{ zIndex: 1, position: "relative" }}>
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            style={{
              background: "linear-gradient(135deg, rgba(155,93,229,0.3), rgba(0,187,249,0.2))",
              border: "1px solid rgba(155,93,229,0.4)",
              borderRadius: 32,
              padding: "48px 32px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              boxShadow: "0 0 60px rgba(155,93,229,0.15)",
            }}
          >
            <div className="text-5xl mb-4">🚀</div>
            <h2
              style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(1.6rem, 4vw, 2.5rem)", marginBottom: 12 }}
            >
              Ready to Train Your Brain?
            </h2>
            <p
              style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.7)", marginBottom: 28, fontSize: "1rem" }}
            >
              Join thousands of kids and teens improving their focus every day.
              <br />
              It's 100% free — no credit card, no catch!
            </p>
            <Link
              to="/register"
              style={{
                fontFamily: "'Fredoka One', cursive",
                background: "linear-gradient(135deg, #FFE033, #FF6B35)",
                color: "#0A0A1A",
                fontSize: "1.2rem",
                padding: "14px 40px",
                borderRadius: "50px",
                boxShadow: "0 0 30px rgba(255,224,51,0.4)",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
              className="hover:opacity-90 transition-all hover:scale-105"
            >
              🎮 Start Training Free <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "24px", textAlign: "center" }}
      >
        <p style={{ fontFamily: "'Nunito', sans-serif", color: "rgba(255,255,255,0.3)", fontSize: "0.85rem" }}>
          🧠 Attention Training Game for ADHD · Made with ❤️ for neurodivergent minds · 100% Free
        </p>
      </footer>
    </div>
  );
}
