"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { listMyGames, ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import type { GameListItem } from "@/types/analysis";
import ImportChessCom from "@/components/ImportChessCom";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimeControl(tc: string | null): string {
  if (!tc || tc === "-") return "";
  const [base, inc] = tc.split("+");
  const mins = Math.floor(parseInt(base) / 60);
  if (isNaN(mins)) return tc;
  if (inc && parseInt(inc) > 0) return `${mins}+${inc}`;
  return `${mins}m`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch { return ""; }
}

function getResultInfo(result: string | null, userColor: "white" | "black") {
  if (!result || result === "*")
    return { label: "–", chipClass: "chip-gray", accent: "var(--border)" };
  const won  = (result === "1-0" && userColor === "white") || (result === "0-1" && userColor === "black");
  const lost = (result === "1-0" && userColor === "black") || (result === "0-1" && userColor === "white");
  if (won)  return { label: "Win",  chipClass: "chip-green", accent: "#22c55e" };
  if (lost) return { label: "Loss", chipClass: "chip-red",   accent: "#ef4444" };
  return       { label: "Draw", chipClass: "chip-amber", accent: "#fbbf24" };
}

function accuracyColor(pct: number): string {
  if (pct >= 85) return "#22c55e";
  if (pct >= 70) return "#86efac";
  if (pct >= 55) return "#fbbf24";
  return "#ef4444";
}

function SourceBadge({ source }: { source: GameListItem["source"] }) {
  const map = {
    chess_com:  { label: "Chess.com", chipClass: "chip-amber" },
    lichess:    { label: "Lichess",   chipClass: "chip-gray" },
    manual_pgn: { label: "PGN",       chipClass: "chip-gray" },
  };
  const { label, chipClass } = map[source] ?? map.manual_pgn;
  return <span className={`chip ${chipClass}`}>{label}</span>;
}

// ---------------------------------------------------------------------------
// Game card
// ---------------------------------------------------------------------------

function GameCard({ game }: { game: GameListItem }) {
  const isPending = game.status === "pending" || game.status === "processing";
  const isFailed  = game.status === "failed";
  const isDone    = game.status === "done";

  const userColor    = game.user_color ?? "white";
  const opponentColor: "white" | "black" = userColor === "white" ? "black" : "white";
  const playerName   = userColor   === "white" ? game.white_player : game.black_player;
  const opponentName = opponentColor === "white" ? game.white_player : game.black_player;
  const userElo      = userColor    === "white" ? game.white_elo : game.black_elo;
  const opponentElo  = opponentColor === "white" ? game.white_elo : game.black_elo;

  const resultInfo  = getResultInfo(game.result, userColor);
  const userAccuracy = isDone ? (userColor === "white" ? game.accuracy_white : game.accuracy_black) : null;
  const userBlunders     = isDone ? (userColor === "white" ? game.blunders_white     : game.blunders_black)     ?? 0 : null;
  const userMistakes     = isDone ? (userColor === "white" ? game.mistakes_white     : game.mistakes_black)     ?? 0 : null;
  const userInaccuracies = isDone ? (userColor === "white" ? game.inaccuracies_white : game.inaccuracies_black) ?? 0 : null;

  const tc   = formatTimeControl(game.time_control);
  const date = formatDate(game.played_at ?? game.created_at);

  return (
    <Link
      href={`/analyze/${game.game_id}`}
      className="block pixel-card transition-all"
      style={{
        textDecoration: "none",
        opacity: isFailed ? 0.5 : 1,
        borderLeftColor: isDone ? resultInfo.accent : "var(--border)",
        borderLeftWidth: 4,
      }}
    >
      <div className="flex-1 px-4 py-3 flex flex-col gap-2.5 min-w-0">

        {/* Row 1: players + result + accuracy */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>
                {userColor === "white" ? "♙" : "♟"} {playerName ?? "You"}
              </span>
              {userElo && (
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>({userElo})</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                vs {opponentName ?? "Opponent"}
              </span>
              {opponentElo && (
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>({opponentElo})</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {userAccuracy !== null && userAccuracy !== undefined && (
              <div className="flex flex-col items-end">
                <span
                  className="text-base font-bold tabular-nums leading-none"
                  style={{ color: accuracyColor(userAccuracy) }}
                >
                  {userAccuracy.toFixed(0)}%
                </span>
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>accuracy</span>
              </div>
            )}
            {isDone && game.result && game.result !== "*" && (
              <span className={`chip ${resultInfo.chipClass} font-pixel`} style={{ fontSize: 8 }}>
                {resultInfo.label}
              </span>
            )}
            {isPending && (
              <span className="chip chip-amber font-pixel" style={{ fontSize: 8 }}>Analyzing…</span>
            )}
            {isFailed && (
              <span className="chip chip-red font-pixel" style={{ fontSize: 8 }}>Failed</span>
            )}
          </div>
        </div>

        {/* Opening name */}
        {(game.opening_name || game.eco_code) && (
          <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
            ♜ {game.opening_name ?? game.eco_code}
          </p>
        )}

        {/* Stats row */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {isDone && (
            <div className="flex items-center gap-1.5">
              {(userBlunders ?? 0) > 0 && (
                <span className="chip chip-red">{userBlunders} blunder{userBlunders !== 1 ? "s" : ""}</span>
              )}
              {(userMistakes ?? 0) > 0 && (
                <span className="chip" style={{ color: "#f97316", borderColor: "rgba(249,115,22,0.4)", background: "rgba(249,115,22,0.08)" }}>
                  {userMistakes} mistake{userMistakes !== 1 ? "s" : ""}
                </span>
              )}
              {(userInaccuracies ?? 0) > 0 && (
                <span className="chip chip-amber">{userInaccuracies} inaccurac{userInaccuracies !== 1 ? "ies" : "y"}</span>
              )}
              {(userBlunders ?? 0) === 0 && (userMistakes ?? 0) === 0 && (userInaccuracies ?? 0) === 0 && (
                <span className="chip chip-green">✓ Clean game</span>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <SourceBadge source={game.source} />
            {tc   && <span className="text-xs" style={{ color: "var(--text-secondary)" }}>· {tc}</span>}
            {date && <span className="text-xs" style={{ color: "var(--text-secondary)" }}>· {date}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function GamesClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [games, setGames]   = useState<GameListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);

  const loadGames = useCallback(async () => {
    try {
      setGames(await listMyGames());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError("Could not load your games. Try refreshing.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    loadGames();
  }, [authLoading, user, router, loadGames]);

  const handleImported = useCallback(() => { loadGames(); }, [loadGames]);

  if (authLoading || loading) {
    return (
      <div className="py-20 text-center font-pixel" style={{ color: "var(--text-secondary)", fontSize: 10 }}>
        Loading your games…
      </div>
    );
  }
  if (error) {
    return (
      <div className="py-20 text-center chip chip-red mx-auto" style={{ display: "inline-block" }}>
        {error}
      </div>
    );
  }

  const done    = games.filter(g => g.status === "done");
  const pending = games.filter(g => g.status === "pending" || g.status === "processing");

  return (
    <div className="flex flex-col gap-6 max-w-2xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-pixel mb-2" style={{ color: "var(--gold)", fontSize: 13 }}>
            ♟ My Games
          </h1>
          {done.length > 0 && (
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {done.length} game{done.length !== 1 ? "s" : ""} analyzed
            </p>
          )}
        </div>
        <Link href="/" className="btn-gold text-xs px-4 py-2">
          + Analyze New
        </Link>
      </div>

      {/* Import card */}
      <ImportChessCom onImported={handleImported} />

      {/* Game list */}
      {games.length === 0 ? (
        <div className="pixel-card py-16 text-center flex flex-col items-center gap-5">
          <span style={{ fontSize: 48 }}>♟</span>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            No games analyzed yet.
          </p>
          <Link href="/" className="btn-gold text-xs px-5 py-2.5">
            Analyze your first game →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pending.length > 0 && (
            <span className="font-pixel chip chip-amber" style={{ fontSize: 8, alignSelf: "flex-start" }}>
              ⏳ In Progress
            </span>
          )}
          {pending.map(g => <GameCard key={g.game_id} game={g} />)}

          {done.length > 0 && pending.length > 0 && (
            <span className="font-pixel chip chip-green mt-2" style={{ fontSize: 8, alignSelf: "flex-start" }}>
              ✓ Completed
            </span>
          )}
          {done.map(g => <GameCard key={g.game_id} game={g} />)}
        </div>
      )}
    </div>
  );
}
