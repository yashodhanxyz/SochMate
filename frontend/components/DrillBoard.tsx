"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Chess } from "chess.js";
import type { DrillItem } from "@/types/analysis";

const Chessboard = dynamic(
  () => import("react-chessboard").then((m) => m.Chessboard),
  { ssr: false }
);

type Phase = "playing" | "correct" | "revealed";

interface Props {
  drill: DrillItem;
  onResult: (r: "correct" | "skipped") => void;
}

export default function DrillBoard({ drill, onResult }: Props) {
  const {
    fen_before, best_move_uci, best_move_san,
    player_color, classification, explanation,
    move_number, san_played, opening_name,
  } = drill;

  const [phase, setPhase]           = useState<Phase>("playing");
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint]     = useState(false);
  const [flashFrom, setFlashFrom]   = useState<string | null>(null);
  const [flashTo, setFlashTo]       = useState<string | null>(null);
  const [afterFen, setAfterFen]     = useState<string | null>(null);

  function onDrop({
    sourceSquare,
    targetSquare,
  }: {
    piece: { pieceType: string; isSparePiece: boolean; position: string };
    sourceSquare: string;
    targetSquare: string | null;
  }): boolean {
    if (phase !== "playing" || !targetSquare) return false;

    const attempt  = sourceSquare + targetSquare;
    const expected = best_move_uci.slice(0, 4);

    if (attempt !== expected) {
      setFlashFrom(sourceSquare);
      setFlashTo(targetSquare);
      setWrongCount((n) => n + 1);
      setTimeout(() => { setFlashFrom(null); setFlashTo(null); }, 700);
      return false;
    }

    // Correct — compute result position
    try {
      const chess = new Chess(fen_before);
      chess.move({ from: sourceSquare, to: targetSquare, promotion: best_move_uci[4] ?? "q" });
      setAfterFen(chess.fen());
    } catch { /* leave position unchanged */ }

    setPhase("correct");
    return true;
  }

  // Square highlights
  const squareStyles: Record<string, React.CSSProperties> = {};
  if (flashFrom) squareStyles[flashFrom] = { background: "rgba(239,68,68,0.50)" };
  if (flashTo)   squareStyles[flashTo]   = { background: "rgba(239,68,68,0.35)" };
  if (showHint && phase === "playing")
    squareStyles[best_move_uci.slice(0, 2)] = { background: "rgba(251,191,36,0.55)" };
  if (phase === "revealed") {
    squareStyles[best_move_uci.slice(0, 2)] = { background: "rgba(34,211,238,0.55)" };
    squareStyles[best_move_uci.slice(2, 4)] = { background: "rgba(34,211,238,0.35)" };
  }

  const displayFen = phase === "correct" && afterFen ? afterFen : fen_before;

  const statusText = (() => {
    if (phase === "correct")  return `✓ Correct! Best was ${best_move_san ?? best_move_uci}`;
    if (phase === "revealed") return `Answer: ${best_move_san ?? best_move_uci}`;
    if (wrongCount > 0)       return `✗ Not quite — try again`;
    return "Find the best move";
  })();

  const statusColor = (() => {
    if (phase === "correct")  return "#22c55e";
    if (phase === "revealed") return "var(--cyan)";
    if (wrongCount > 0)       return "#ef4444";
    return "var(--text-primary)";
  })();

  return (
    <div className="pixel-card pixel-card-cyan p-5 flex flex-col gap-4">

      {/* Context bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`chip ${classification === "blunder" ? "chip-red" : "chip-amber"} font-pixel`}
          style={{ fontSize: 8 }}
        >
          {classification}
        </span>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Move {move_number} · You played {san_played}
        </span>
        {opening_name && (
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>· {opening_name}</span>
        )}
      </div>

      {/* Status */}
      <div
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          padding: "8px 14px",
          fontSize: 13,
          fontWeight: 600,
          color: statusColor,
          minHeight: 36,
          display: "flex",
          alignItems: "center",
          transition: "color 0.2s",
        }}
      >
        {statusText}
      </div>

      {/* Board */}
      <div style={{ width: "100%", maxWidth: 420, margin: "0 auto" }}>
        <Chessboard
          options={{
            position: displayFen,
            onPieceDrop: onDrop,
            boardOrientation: player_color,
            allowDragging: phase === "playing",
            squareStyles,
            boardStyle: { borderRadius: 6, boxShadow: "0 2px 12px rgba(0,0,0,0.35)" },
            darkSquareStyle:  { backgroundColor: "#769656" },
            lightSquareStyle: { backgroundColor: "#eeeed2" },
          }}
        />
      </div>

      {/* Explanation (after solved or revealed) */}
      {(phase === "correct" || phase === "revealed") && explanation && (
        <div
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            padding: "10px 14px",
            fontSize: 13,
            color: "var(--text-secondary)",
            lineHeight: 1.65,
          }}
        >
          {explanation}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {phase === "playing" && (
          <>
            {wrongCount >= 1 && !showHint && (
              <button
                onClick={() => setShowHint(true)}
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  padding: "6px 14px",
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  borderRadius: 6,
                }}
              >
                Hint
              </button>
            )}
            {wrongCount >= 2 && (
              <button
                onClick={() => setPhase("revealed")}
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  padding: "6px 14px",
                  fontSize: 13,
                  color: "var(--cyan)",
                  cursor: "pointer",
                  borderRadius: 6,
                }}
              >
                Reveal answer
              </button>
            )}
            <button
              onClick={() => onResult("skipped")}
              style={{
                marginLeft: "auto",
                background: "transparent",
                border: "1px solid var(--border-2)",
                padding: "6px 14px",
                fontSize: 13,
                color: "var(--text-muted)",
                cursor: "pointer",
                borderRadius: 6,
              }}
            >
              Skip →
            </button>
          </>
        )}

        {phase === "correct" && (
          <button
            onClick={() => onResult("correct")}
            className="btn-cyan text-xs px-5 py-2"
            style={{ marginLeft: "auto" }}
          >
            Next drill →
          </button>
        )}

        {phase === "revealed" && (
          <button
            onClick={() => onResult("skipped")}
            className="btn-ghost text-xs px-5 py-2"
            style={{ marginLeft: "auto" }}
          >
            Next drill →
          </button>
        )}
      </div>
    </div>
  );
}
