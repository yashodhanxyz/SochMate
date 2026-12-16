import Link from "next/link";
import GameInput from "@/components/GameInput";

/* ─── tiny server component helpers ─────────────────────────────────────── */

function Star({ className, style, children }: { className?: string; style?: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{ pointerEvents: "none", userSelect: "none", position: "absolute", ...style }}
    >
      {children}
    </span>
  );
}

/* ─── Realm tile — mirrors codedex course cards ──────────────────────────── */
function RealmTile({
  href,
  eyebrow,
  title,
  description,
  xp,
  chapters,
  accent,
  piece,
  bgFrom,
  bgTo,
  btnClass,
}: {
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  xp: string;
  chapters: string;
  accent: string;
  piece: string;
  bgFrom: string;
  bgTo: string;
  btnClass: string;
}) {
  return (
    <Link
      href={href}
      className={`realm-tile realm-tile-${accent} flex flex-col no-underline`}
      style={{ textDecoration: "none" }}
    >
      {/* Illustration header */}
      <div
        className="relative flex items-center justify-center overflow-hidden"
        style={{
          height: 180,
          background: `linear-gradient(135deg, ${bgFrom}, ${bgTo})`,
          borderBottom: `1px solid var(--border)`,
        }}
      >
        {/* Faint grid overlay */}
        <div
          style={{
            position: "absolute", inset: 0,
            backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        {/* Large chess piece */}
        <span style={{ fontSize: 90, lineHeight: 1, position: "relative", zIndex: 1, filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.5))" }}>
          {piece}
        </span>
        {/* XP badge top-right */}
        <span
          className="chip chip-yellow absolute"
          style={{ top: 12, right: 12, zIndex: 2 }}
        >
          ⭐ {xp} XP
        </span>
      </div>

      {/* Card body */}
      <div className="flex flex-col gap-3 p-5">
        {/* Eyebrow */}
        <span className="section-eyebrow" style={{ color: `var(--${accent})` }}>
          {eyebrow}
        </span>

        {/* Title */}
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)", lineHeight: 1.3 }}>
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.65 }}>
          {description}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
          <span>📊 {chapters}</span>
        </div>

        {/* CTA */}
        <button className={`${btnClass} w-full mt-1`} style={{ pointerEvents: "none" }}>
          Start →
        </button>
      </div>
    </Link>
  );
}

/* ─── How it works step ─────────────────────────────────────────────────── */
function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div
        className="w-10 h-10 flex items-center justify-center font-pixel rounded-lg shrink-0"
        style={{ background: "var(--surface-2)", border: "1.5px solid var(--border-2)", color: "var(--yellow)", fontSize: 11 }}
      >
        {n}
      </div>
      <h4 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{title}</h4>
      <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{body}</p>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="flex flex-col">

      {/* ══════════════════════════════════════════════════════════════════
          HERO — full width, codedex style
      ══════════════════════════════════════════════════════════════════ */}
      <section
        className="relative flex flex-col items-center text-center overflow-hidden"
        style={{ padding: "72px 24px 80px", minHeight: "calc(100vh - 60px)" }}
      >
        {/* Background radial glow */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,222,89,0.07) 0%, transparent 70%)",
        }} />

        {/* Floating stars */}
        <Star className="star-a text-3xl text-yellow" style={{ top: 40,  left: "6%",  color: "var(--yellow)" }}>✦</Star>
        <Star className="star-b text-xl"              style={{ top: 90,  right: "8%", color: "var(--yellow)" }}>★</Star>
        <Star className="star-c text-sm"              style={{ top: 20,  left: "28%", color: "var(--yellow)" }}>⋆</Star>
        <Star className="star-d text-2xl"             style={{ top: 120, left: "55%", color: "var(--purple)" }}>✧</Star>
        <Star className="star-e text-base"            style={{ top: 55,  right: "22%",color: "var(--pink)" }}>✦</Star>
        <Star className="star-a text-xs"              style={{ top: 160, left: "40%", color: "var(--yellow)", opacity: 0.5 }}>★</Star>
        <Star className="star-b text-lg"              style={{ top: 200, right: "35%",color: "var(--cyan)" }}>⋆</Star>

        {/* Eyebrow chip */}
        <div className="relative z-10 mb-8">
          <span className="chip chip-yellow font-pixel" style={{ fontSize: 9, letterSpacing: "0.15em" }}>
            ♟ Chess Improvement Platform
          </span>
        </div>

        {/* ── MAIN HEADING — huge, codedex-style ── */}
        <h1
          className="font-pixel text-glow-yellow relative z-10"
          style={{
            fontSize: "clamp(1.4rem, 5vw, 3.6rem)",
            lineHeight: 1.7,
            maxWidth: 900,
            marginBottom: 12,
          }}
        >
          Start Your Chess<br />Adventure
          <span className="star-c inline-block ml-3" style={{ color: "var(--yellow)", fontSize: "0.7em", verticalAlign: "middle" }}>
            ⋆˙⟡
          </span>
        </h1>

        {/* Subtext */}
        <p
          className="relative z-10"
          style={{
            color: "var(--text-secondary)",
            fontSize: 17,
            lineHeight: 1.8,
            maxWidth: 560,
            marginBottom: 40,
          }}
        >
          Analyze games with Stockfish, master your openings, and level up your
          chess — one move at a time.
        </p>

        {/* CTA buttons */}
        <div className="relative z-10 flex items-center gap-4 flex-wrap justify-center" style={{ marginBottom: 64 }}>
          <Link href="/#analyze" className="btn-primary" style={{ fontSize: 15, padding: "14px 32px" }}>
            Analyze a Game ♟
          </Link>
          <Link href="/gambits" className="btn-secondary" style={{ fontSize: 15, padding: "13px 28px" }}>
            Browse Gambits
          </Link>
        </div>

        {/* ── INLINE ANALYZE CARD ── */}
        <div
          id="analyze"
          className="relative z-10 card w-full"
          style={{
            maxWidth: 560,
            background: "var(--surface)",
            border: "1.5px solid var(--border-2)",
          }}
        >
          <div
            className="flex items-center gap-2 px-5 py-3"
            style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
          >
            <span className="w-3 h-3 rounded-full" style={{ background: "#ef4444" }} />
            <span className="w-3 h-3 rounded-full" style={{ background: "#fbbf24" }} />
            <span className="w-3 h-3 rounded-full" style={{ background: "#22c55e" }} />
            <span className="font-pixel ml-2" style={{ color: "var(--text-muted)", fontSize: 9 }}>
              sochmate — analyze
            </span>
          </div>
          <div className="p-6">
            <GameInput />
          </div>
        </div>

        {/* Stats ribbon */}
        <div
          className="relative z-10 flex items-center gap-6 flex-wrap justify-center"
          style={{ marginTop: 32, color: "var(--text-muted)", fontSize: 12 }}
        >
          <span>✦ Free account</span>
          <span>·</span>
          <span>⚡ ~20 sec analysis</span>
          <span>·</span>
          <span>♜ Stockfish 16</span>
          <span>·</span>
          <span>📊 Results saved</span>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          ADVENTURE PATHS — codedex course tiles
      ══════════════════════════════════════════════════════════════════ */}
      <section
        style={{ padding: "80px 24px", borderTop: "1px solid var(--border)" }}
        className="relative"
      >
        {/* Section BG glow */}
        <div style={{ position:"absolute", inset:0, pointerEvents:"none",
          background: "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(168,85,247,0.06) 0%, transparent 70%)" }} />

        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="flex flex-col items-center text-center gap-3 mb-12">
            <span className="section-eyebrow">Choose your path</span>
            <h2
              className="font-pixel"
              style={{ color: "var(--text-primary)", fontSize: "clamp(0.9rem, 2.5vw, 1.6rem)", lineHeight: 1.8 }}
            >
              Adventure Tracks ✦
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 15, maxWidth: 480 }}>
              Three paths to chess mastery. Each one levels up a different part of your game.
            </p>
          </div>

          {/* Realm tiles grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <RealmTile
              href="/#analyze"
              eyebrow="ANALYZE · Stockfish engine"
              title="Game Analysis"
              description="Submit any game and get a detailed Stockfish breakdown — every blunder, mistake, and missed brilliancy explained."
              xp="500"
              chapters="Every game you play"
              accent="yellow"
              piece="♟"
              bgFrom="#1a1600"
              bgTo="#2a2000"
              btnClass="btn-primary"
            />
            <RealmTile
              href="/openings"
              eyebrow="STUDY · Opening theory"
              title="Opening Mastery"
              description="Track your win rates across every opening. Find your weaknesses, build your repertoire, own the board from move 1."
              xp="300"
              chapters="Across your game history"
              accent="purple"
              piece="♜"
              bgFrom="#110a2a"
              bgTo="#1a1040"
              btnClass="btn-purple"
            />
            <RealmTile
              href="/gambits"
              eyebrow="PRACTICE · Interactive board"
              title="Gambit Training"
              description="Learn the sharpest gambit lines cold. Practice main lines on a live board until every response is automatic."
              xp="400"
              chapters="12+ gambits included"
              accent="pink"
              piece="♞"
              bgFrom="#200a14"
              bgTo="#300d1e"
              btnClass="btn-pink"
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════════ */}
      <section
        style={{ padding: "80px 24px", borderTop: "1px solid var(--border)" }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col items-center text-center gap-3 mb-14">
            <span className="section-eyebrow">Your journey</span>
            <h2
              className="font-pixel"
              style={{ color: "var(--text-primary)", fontSize: "clamp(0.8rem, 2.2vw, 1.4rem)", lineHeight: 1.8 }}
            >
              How it works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <Step
              n="01"
              title="Submit a game"
              body="Paste a Chess.com or Lichess URL, or drop in raw PGN. We handle any format."
            />
            <Step
              n="02"
              title="Stockfish analyses it"
              body="Every single move is evaluated at depth 18+. Blunders, mistakes, inaccuracies — all flagged with the best alternative."
            />
            <Step
              n="03"
              title="Level up"
              body="Spot your patterns, track your openings over time, and practice the lines that trip you up most."
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          BOTTOM CTA BANNER
      ══════════════════════════════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden"
        style={{ padding: "80px 24px", borderTop: "1px solid var(--border)" }}
      >
        <div style={{ position:"absolute", inset:0, pointerEvents:"none",
          background: "radial-gradient(ellipse 70% 80% at 50% 50%, rgba(255,222,89,0.06) 0%, transparent 70%)" }} />

        <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-6">
          <span className="star-a text-3xl" style={{ color: "var(--yellow)" }}>✦</span>
          <h2
            className="font-pixel text-glow-yellow"
            style={{ fontSize: "clamp(0.9rem, 2.5vw, 1.8rem)", lineHeight: 1.8 }}
          >
            Ready to start your adventure?
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 16, lineHeight: 1.7 }}>
            Free account. No credit card. Just better chess.
          </p>
          <div className="flex gap-4 flex-wrap justify-center">
            <Link href="/register" className="btn-primary" style={{ fontSize: 15, padding: "14px 36px" }}>
              Join free ♟
            </Link>
            <Link href="/login" className="btn-secondary" style={{ fontSize: 15, padding: "13px 28px" }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
