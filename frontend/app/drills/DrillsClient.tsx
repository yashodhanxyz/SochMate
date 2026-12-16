"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDrills, ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import type { DrillItem } from "@/types/analysis";
import DrillBoard from "@/components/DrillBoard";

const SESSION_SIZE = 20;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function DrillsClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [allDrills, setAllDrills] = useState<DrillItem[]>([]);
  const [session, setSession]     = useState<DrillItem[]>([]);
  const [index, setIndex]         = useState(0);
  const [results, setResults]     = useState<("correct" | "skipped")[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    async function load() {
      try {
        const drills = await getDrills();
        setAllDrills(drills);
        const s = shuffle(drills).slice(0, SESSION_SIZE);
        setSession(s);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) router.replace("/login");
        else setError("Could not load drills. Try refreshing.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [authLoading, user, router]);

  function startNewSession() {
    setSession(shuffle(allDrills).slice(0, SESSION_SIZE));
    setIndex(0);
    setResults([]);
  }

  function handleResult(r: "correct" | "skipped") {
    setResults((prev) => [...prev, r]);
    setIndex((prev) => prev + 1);
  }

  if (authLoading || loading) {
    return (
      <div className="py-20 text-center font-pixel" style={{ color: "var(--text-secondary)", fontSize: 10 }}>
        Loading drills…
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <span className="chip chip-red">{error}</span>
      </div>
    );
  }

  // Empty state
  if (allDrills.length === 0) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="pixel-card py-16 text-center flex flex-col items-center gap-5">
          <span style={{ fontSize: 48 }}>⚔</span>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            No drills yet — analyze some games first and your blunders will appear here.
          </p>
          <Link href="/" className="btn-gold text-xs px-5 py-2.5">
            Analyze your first game →
          </Link>
        </div>
      </div>
    );
  }

  const done    = index >= session.length;
  const solved  = results.filter((r) => r === "correct").length;
  const skipped = results.filter((r) => r === "skipped").length;

  // Session complete screen
  if (done) {
    const pct = Math.round((solved / session.length) * 100);
    const grade = pct >= 80 ? "Excellent" : pct >= 60 ? "Good work" : pct >= 40 ? "Keep drilling" : "Keep practicing";
    return (
      <div className="max-w-xl mx-auto">
        <div className="pixel-card pixel-card-cyan p-8 flex flex-col items-center gap-6 text-center">
          <h2 className="font-pixel" style={{ color: "var(--cyan)", fontSize: 13 }}>
            ⚔ Session Complete
          </h2>

          <p className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>
            {grade}
          </p>

          {/* Stats */}
          <div className="flex gap-10">
            <div>
              <div className="text-4xl font-bold tabular-nums" style={{ color: "#22c55e" }}>{solved}</div>
              <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Solved</div>
            </div>
            <div>
              <div className="text-4xl font-bold tabular-nums" style={{ color: "var(--text-muted)" }}>{skipped}</div>
              <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Skipped</div>
            </div>
            <div>
              <div className="text-4xl font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{session.length}</div>
              <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Total</div>
            </div>
          </div>

          {/* Accuracy bar */}
          <div className="w-full">
            <div className="flex justify-between text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
              <span>Accuracy</span>
              <span>{pct}%</span>
            </div>
            <div style={{ height: 8, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: "var(--cyan)", transition: "width 0.5s ease" }} />
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={startNewSession} className="btn-cyan text-xs px-6 py-2.5">
              New session →
            </button>
            <Link href="/games" className="btn-ghost text-xs px-5 py-2.5">
              My Games
            </Link>
          </div>

          {allDrills.length > SESSION_SIZE && (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {allDrills.length} total drills available · {SESSION_SIZE} per session
            </p>
          )}
        </div>
      </div>
    );
  }

  const drill = session[index];

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-pixel mb-1" style={{ color: "var(--cyan)", fontSize: 13 }}>
            ⚔ Blunder Drill
          </h1>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {allDrills.length} drill{allDrills.length !== 1 ? "s" : ""} from your games
          </p>
        </div>
        <Link href="/games" className="btn-ghost text-xs px-4 py-2">
          ← My Games
        </Link>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div
          className="flex-1"
          style={{ height: 6, background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          <div
            style={{
              height: "100%",
              width: `${(index / session.length) * 100}%`,
              background: "var(--cyan)",
              transition: "width 0.3s ease",
            }}
          />
        </div>
        <span
          className="font-pixel tabular-nums shrink-0"
          style={{ fontSize: 9, color: "var(--text-secondary)", minWidth: 44, textAlign: "right" }}
        >
          {index + 1} / {session.length}
        </span>
      </div>

      {/* Drill board — keyed so it remounts cleanly for each drill */}
      <DrillBoard
        key={drill.drill_id}
        drill={drill}
        onResult={handleResult}
      />
    </div>
  );
}
