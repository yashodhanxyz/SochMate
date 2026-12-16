"use client";

import { useState } from "react";
import { GAMBITS, type GambitData } from "@/lib/gambits";
import GambitPractice from "@/components/GambitPractice";

function ColorBadge({ color }: { color: "white" | "black" }) {
  return (
    <span
      className="chip font-pixel"
      style={{
        fontSize: 8,
        background: color === "white" ? "#f0d9b5" : "#1a1a1a",
        color:      color === "white" ? "#3b2b1a" : "#f0d9b5",
        borderColor: color === "white" ? "#c8a96a" : "#555",
      }}
    >
      {color === "white" ? "♙ White" : "♟ Black"}
    </span>
  );
}

function GambitCard({
  gambit,
  isActive,
  onSelect,
}: {
  gambit: GambitData;
  isActive: boolean;
  onSelect: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="pixel-card pixel-card-pink"
      style={{
        borderColor: isActive ? "var(--pink)" : "var(--border)",
        boxShadow:   isActive ? "4px 4px 0px var(--pink-dark)" : "4px 4px 0px var(--border)",
        transition:  "border-color 0.15s, box-shadow 0.15s",
      }}
    >
      {/* Card header */}
      <div style={{ padding: "18px 20px 0" }}>
        <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {gambit.name}
              </h2>
              <span className="chip chip-gray font-pixel" style={{ fontSize: 8 }}>{gambit.eco}</span>
              <ColorBadge color={gambit.player_color} />
            </div>
            <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>
              {gambit.tagline}
            </p>
          </div>
        </div>

        {/* Theory */}
        <div style={{ marginTop: 12 }}>
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.65,
              color: "var(--text-secondary)",
              maxHeight: expanded ? "none" : "3.3em",
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: expanded ? "unset" : 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            {gambit.theory}
          </p>
          <button
            onClick={() => setExpanded(p => !p)}
            style={{
              fontSize: 11,
              color: "var(--pink)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px 0 0",
              fontWeight: 700,
            }}
          >
            {expanded ? "Show less ▲" : "Read more ▼"}
          </button>
        </div>

        {/* Key ideas */}
        {expanded && (
          <div
            style={{
              marginTop: 12,
              background: "var(--surface-2)",
              border: "2px solid var(--border)",
              padding: "10px 14px",
            }}
          >
            <p className="font-pixel mb-2" style={{ color: "var(--text-secondary)", fontSize: 8 }}>
              KEY IDEAS
            </p>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              {gambit.key_ideas.map((idea, i) => (
                <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13 }}>
                  <span style={{ color: "var(--pink)", flexShrink: 0, marginTop: 2 }}>▸</span>
                  <span style={{ color: "var(--text-secondary)", lineHeight: 1.5 }}>{idea}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 12,
          borderTop: "2px solid var(--border)",
        }}
      >
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {gambit.moves_uci.length} moves in main line
        </span>
        <button
          onClick={onSelect}
          className={isActive ? "btn-ghost text-xs px-4 py-2" : "btn-pink text-xs px-4 py-2"}
        >
          {isActive ? "↑ Hide board" : "Practice →"}
        </button>
      </div>

      {/* Inline practice board */}
      {isActive && (
        <div style={{ borderTop: "2px solid var(--border)", padding: "0 20px 20px" }}>
          <GambitPractice gambit={gambit} onClose={onSelect} />
        </div>
      )}
    </div>
  );
}

export default function GambitsClient() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter]     = useState<"all" | "white" | "black">("all");

  const visible = GAMBITS.filter(g => filter === "all" || g.player_color === filter);

  function toggleGambit(id: string) {
    setActiveId(prev => (prev === id ? null : id));
  }

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "32px 16px 64px" }}>

      {/* Header */}
      <div className="mb-7">
        <h1 className="font-pixel mb-3" style={{ color: "var(--pink)", fontSize: 13 }}>
          ♞ Gambit Library
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>
          Study the theory behind each gambit and practice the main line on an interactive board.
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        {(["all", "white", "black"] as const).map((f) => (
          <button
            key={f}
            onClick={() => { setFilter(f); setActiveId(null); }}
            className="text-xs font-bold px-4 py-2 transition-all"
            style={{
              background:   filter === f ? "var(--pink)"   : "var(--surface-2)",
              color:        filter === f ? "#fff"           : "var(--text-secondary)",
              border:       `2px solid ${filter === f ? "var(--pink-dark)" : "var(--border)"}`,
              boxShadow:    filter === f ? "2px 2px 0px var(--pink-dark)" : "2px 2px 0px var(--border)",
              cursor:       "pointer",
              borderRadius: 0,
              transform:    filter === f ? "translate(-1px,-1px)" : "none",
            }}
          >
            {f === "all" ? `All (${GAMBITS.length})` : f === "white" ? "♙ White" : "♟ Black"}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-4">
        {visible.map(g => (
          <GambitCard
            key={g.id}
            gambit={g}
            isActive={activeId === g.id}
            onSelect={() => toggleGambit(g.id)}
          />
        ))}
      </div>
    </div>
  );
}
