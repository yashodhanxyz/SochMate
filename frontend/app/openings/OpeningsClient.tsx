"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getOpeningStats, ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import type { OpeningStatsItem, ColorStats } from "@/types/analysis";

type Tab      = "all" | "gambits";
type SortKey  = "games" | "accuracy" | "winrate";

function winRate(wins: number, games: number) { return games > 0 ? wins / games : 0; }

function tierInfo(wr: number): { label: string; chipClass: string; accent: string } {
  if (wr >= 0.55) return { label: "Strong",     chipClass: "chip-green", accent: "#22c55e" };
  if (wr >= 0.35) return { label: "Developing", chipClass: "chip-amber", accent: "#fbbf24" };
  return               { label: "Needs Work",  chipClass: "chip-red",   accent: "#ef4444" };
}

function accuracyColor(pct: number) {
  if (pct >= 85) return "#22c55e";
  if (pct >= 70) return "#86efac";
  if (pct >= 55) return "#fbbf24";
  return "#ef4444";
}

function effectiveWinRate(item: OpeningStatsItem) {
  if (item.is_gambit && item.gambit_color) {
    const cs = item.gambit_color === "white" ? item.as_white : item.as_black;
    if (cs && cs.games_played > 0) return winRate(cs.wins, cs.games_played);
  }
  return winRate(item.wins, item.games_played);
}

// ---------------------------------------------------------------------------
// ColorRow
// ---------------------------------------------------------------------------

function ColorRow({ label, cs, isAttacker }: { label: string; cs: ColorStats; isAttacker?: boolean }) {
  const { wins, draws, losses, games_played, avg_accuracy } = cs;
  const winPct  = (wins  / games_played) * 100;
  const drawPct = (draws / games_played) * 100;
  const lossPct = (losses / games_played) * 100;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold" style={{ color: isAttacker ? "var(--text-primary)" : "var(--text-secondary)" }}>
            {label}
          </span>
          {isAttacker && (
            <span className="chip chip-gold font-pixel" style={{ fontSize: 8 }}>attacker</span>
          )}
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {games_played}g · {wins}W {draws}D {losses}L
          </span>
        </div>
        {avg_accuracy !== null && (
          <span className="text-xs font-bold tabular-nums" style={{ color: accuracyColor(avg_accuracy) }}>
            {avg_accuracy.toFixed(0)}% acc
          </span>
        )}
      </div>
      {/* Pixel progress bar */}
      <div style={{ height: 6, background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", overflow: "hidden" }}>
        {winPct  > 0 && <div style={{ width: `${winPct}%`,  background: "#22c55e" }} />}
        {drawPct > 0 && <div style={{ width: `${drawPct}%`, background: "#fbbf24" }} />}
        {lossPct > 0 && <div style={{ width: `${lossPct}%`, background: "#ef4444" }} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// GambitCard
// ---------------------------------------------------------------------------

function GambitCard({ item }: { item: OpeningStatsItem }) {
  const wr   = effectiveWinRate(item);
  const tier = tierInfo(wr);
  const name  = item.opening_name ?? item.eco_code ?? "Unknown";
  const eco   = item.eco_code && item.opening_name ? item.eco_code : null;
  return (
    <div className="pixel-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{name}</span>
          <div className="flex items-center gap-2">
            {eco && (
              <span className="chip chip-gray font-pixel" style={{ fontSize: 8 }}>{eco}</span>
            )}
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {item.games_played} game{item.games_played !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <span className={`chip ${tier.chipClass} font-pixel shrink-0`} style={{ fontSize: 8 }}>
          {tier.label}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {item.as_white && <ColorRow label="As White" cs={item.as_white} isAttacker={item.gambit_color === "white"} />}
        {item.as_black && <ColorRow label="As Black" cs={item.as_black} isAttacker={item.gambit_color === "black"} />}
        {!item.as_white && !item.as_black && (
          <ColorRow label="Overall" cs={{ games_played: item.games_played, wins: item.wins, draws: item.draws, losses: item.losses, avg_accuracy: item.avg_accuracy }} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// OpeningRow
// ---------------------------------------------------------------------------

function OpeningRow({ item }: { item: OpeningStatsItem }) {
  const { wins, draws, losses, games_played, avg_accuracy, opening_name, eco_code } = item;
  const wr      = winRate(wins, games_played);
  const tier    = tierInfo(wr);
  const winPct  = games_played > 0 ? (wins  / games_played) * 100 : 0;
  const drawPct = games_played > 0 ? (draws / games_played) * 100 : 0;
  const lossPct = games_played > 0 ? (losses / games_played) * 100 : 0;
  const name = opening_name ?? eco_code ?? "Unknown Opening";
  const eco  = eco_code && opening_name ? eco_code : null;

  return (
    <div className="pixel-card p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{name}</span>
            {item.is_gambit && (
              <span className="chip chip-amber font-pixel shrink-0" style={{ fontSize: 7 }}>gambit</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {eco && <span className="chip chip-gray font-pixel" style={{ fontSize: 8 }}>{eco}</span>}
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {games_played} game{games_played !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {avg_accuracy !== null && (
            <div className="flex flex-col items-end">
              <span className="text-base font-bold tabular-nums leading-none" style={{ color: accuracyColor(avg_accuracy) }}>
                {avg_accuracy.toFixed(0)}%
              </span>
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>accuracy</span>
            </div>
          )}
          <span className={`chip ${tier.chipClass} font-pixel`} style={{ fontSize: 8 }}>{tier.label}</span>
        </div>
      </div>
      <div style={{ height: 6, background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", overflow: "hidden" }}>
        {winPct  > 0 && <div style={{ width: `${winPct}%`,  background: "#22c55e" }} />}
        {drawPct > 0 && <div style={{ width: `${drawPct}%`, background: "#fbbf24" }} />}
        {lossPct > 0 && <div style={{ width: `${lossPct}%`, background: "#ef4444" }} />}
      </div>
      <div className="flex items-center gap-3">
        {[["#22c55e", wins, "W"], ["#fbbf24", draws, "D"], ["#ef4444", losses, "L"]].map(([color, count, lbl]) => (
          <div key={lbl as string} className="flex items-center gap-1">
            <span className="inline-block w-2 h-2" style={{ background: color as string }} />
            <span className="text-xs tabular-nums" style={{ color: "var(--text-secondary)" }}>{count} {lbl}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sort + Tab buttons
// ---------------------------------------------------------------------------

function SortButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-xs px-3 py-1.5 font-bold transition-all"
      style={{
        background:   active ? "var(--purple)" : "var(--surface-2)",
        color:        active ? "#fff"          : "var(--text-secondary)",
        border:       `2px solid ${active ? "var(--purple-dark)" : "var(--border)"}`,
        boxShadow:    active ? "2px 2px 0px var(--purple-dark)" : "2px 2px 0px var(--border)",
        cursor:       "pointer",
        borderRadius: 0,
      }}
    >
      {children}
    </button>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 py-2.5 text-xs font-bold transition-colors"
      style={{
        background:   "transparent",
        color:        active ? "var(--purple)" : "var(--text-secondary)",
        borderBottom: `2px solid ${active ? "var(--purple)" : "transparent"}`,
        cursor:       "pointer",
        textShadow:   active ? "0 0 12px var(--purple-glow)" : "none",
      }}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function OpeningsClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems]   = useState<OpeningStatsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);
  const [tab, setTab]       = useState<Tab>("all");
  const [sort, setSort]     = useState<SortKey>("games");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    async function load() {
      try { setItems(await getOpeningStats()); }
      catch (err) {
        if (err instanceof ApiError && err.status === 401) router.replace("/login");
        else setError("Could not load opening stats. Try refreshing.");
      } finally { setLoading(false); }
    }
    load();
  }, [authLoading, user, router]);

  if (authLoading || loading) {
    return (
      <div className="py-20 text-center font-pixel" style={{ color: "var(--text-secondary)", fontSize: 10 }}>
        Loading openings…
      </div>
    );
  }
  if (error) {
    return <div className="py-20 text-center chip chip-red mx-auto" style={{ display: "inline-block" }}>{error}</div>;
  }

  const gambits     = items.filter(i => i.is_gambit);
  const totalGames  = items.reduce((s, i) => s + i.games_played, 0);
  const gambitsCount = gambits.reduce((s, i) => s + i.games_played, 0);
  const needsWork   = gambits.filter(item => {
    if (!item.gambit_color) return false;
    const cs = item.gambit_color === "white" ? item.as_white : item.as_black;
    if (!cs || cs.games_played < 2) return false;
    return winRate(cs.wins, cs.games_played) < 0.40;
  });

  function sortedItems(list: OpeningStatsItem[]) {
    return [...list].sort((a, b) => {
      if (sort === "accuracy") return (b.avg_accuracy ?? -1) - (a.avg_accuracy ?? -1);
      if (sort === "winrate")  return effectiveWinRate(b) - effectiveWinRate(a);
      return b.games_played - a.games_played;
    });
  }

  return (
    <div className="flex flex-col gap-0 max-w-2xl">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-pixel mb-2" style={{ color: "var(--purple)", fontSize: 13 }}>
            ♜ Opening Report
          </h1>
          {totalGames > 0 && (
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {items.length} opening{items.length !== 1 ? "s" : ""} · {totalGames} games analyzed
            </p>
          )}
        </div>
        <Link href="/games" className="btn-ghost text-xs px-4 py-2">
          ← My Games
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="pixel-card py-16 text-center flex flex-col items-center gap-5">
          <span style={{ fontSize: 48 }}>♜</span>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No analyzed games yet.</p>
          <Link href="/" className="btn-gold text-xs px-5 py-2.5">Analyze your first game →</Link>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div
            className="flex"
            style={{ background: "var(--surface)", border: "2px solid var(--border)", borderBottom: "none" }}
          >
            <TabButton active={tab === "all"}    onClick={() => setTab("all")}>
              All Openings ({items.length})
            </TabButton>
            <TabButton active={tab === "gambits"} onClick={() => setTab("gambits")}>
              Gambits {gambits.length > 0 ? `(${gambitsCount}g)` : ""}
            </TabButton>
          </div>

          {/* Tab body */}
          <div
            className="p-4 flex flex-col gap-4"
            style={{ background: "var(--surface)", border: "2px solid var(--border)", borderTop: "none" }}
          >
            {/* Sort controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-pixel" style={{ color: "var(--text-secondary)", fontSize: 8 }}>Sort:</span>
              <SortButton active={sort === "games"}    onClick={() => setSort("games")}>Most played</SortButton>
              <SortButton active={sort === "winrate"}  onClick={() => setSort("winrate")}>Win rate</SortButton>
              <SortButton active={sort === "accuracy"} onClick={() => setSort("accuracy")}>Accuracy</SortButton>
            </div>

            {tab === "all" && (
              <div className="flex flex-col gap-3">
                {sortedItems(items).map((item, i) => (
                  <OpeningRow key={`${item.eco_code}-${i}`} item={item} />
                ))}
              </div>
            )}

            {tab === "gambits" && (
              <>
                {gambits.length === 0 ? (
                  <div className="py-10 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
                    No gambit games found yet. Play some gambits and analyze them!
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {needsWork.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <span className="chip chip-red font-pixel" style={{ fontSize: 8 }}>⚠ Study these</span>
                          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            — win rate below 40% as attacker
                          </span>
                        </div>
                        {needsWork.map((item, i) => (
                          <GambitCard key={`nw-${item.eco_code}-${i}`} item={item} />
                        ))}
                        <div style={{ borderTop: "2px solid var(--border)", marginTop: 4 }} />
                      </div>
                    )}
                    <div className="flex flex-col gap-3">
                      {sortedItems(gambits).map((item, i) => (
                        <GambitCard key={`g-${item.eco_code}-${i}`} item={item} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
