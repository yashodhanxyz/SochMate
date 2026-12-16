"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { submitGame, ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

type UserColor = "white" | "black" | null;

export default function GameInput() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [input, setInput]         = useState("");
  const [userColor, setUserColor] = useState<UserColor>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const trimmed = input.trim().toLowerCase();
  const isUrl =
    trimmed.includes("chess.com/game/") ||
    /lichess\.org\/[a-z0-9]{8}/i.test(trimmed);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const result = await submitGame(input.trim(), userColor);
      router.push(`/analyze/${result.game_id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <div className="flex flex-col items-center gap-5 py-2">
        <p className="text-sm text-center" style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>
          Sign in to analyze games and track your improvement.
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Link href="/login"    className="btn-secondary" style={{ fontSize: 13 }}>Sign in</Link>
          <Link href="/register" className="btn-primary"   style={{ fontSize: 13 }}>Create free account ♟</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      {/* Textarea */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="game-input"
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--text-secondary)" }}
        >
          Chess.com / Lichess URL or PGN
        </label>
        <textarea
          id="game-input"
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={"https://www.chess.com/game/live/...\nhttps://lichess.org/abc123de\n\nOr paste PGN:\n1. e4 e5 2. Nf3 Nc6 ..."}
          disabled={loading}
          className="pixel-input w-full font-mono resize-y"
          style={{ minHeight: 116, fontSize: 13, lineHeight: 1.6 }}
        />
      </div>

      {/* Color selector */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>
          I played as
        </span>
        <div className="flex gap-2 flex-wrap">
          {(["white", "black", null] as UserColor[]).map((c) => {
            const active = userColor === c;
            return (
              <button
                key={String(c)}
                type="button"
                onClick={() => setUserColor(c)}
                className="text-sm font-semibold px-4 py-2 rounded-lg transition-all"
                style={{
                  background: active ? "var(--yellow)"  : "var(--surface-2)",
                  color:      active ? "#0d0d0d"         : "var(--text-secondary)",
                  border:    `1.5px solid ${active ? "rgba(255,222,89,0.6)" : "var(--border-2)"}`,
                  boxShadow:  active ? "0 3px 0 var(--yellow-dark)" : "none",
                  transform:  active ? "translateY(-1px)" : "none",
                  cursor:     "pointer",
                }}
              >
                {c === null ? "Auto-detect" : c === "white" ? "♙ White" : "♟ Black"}
              </button>
            );
          })}
        </div>
        {isUrl && userColor === null && (
          <p className="text-xs" style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
            Color will be detected from the URL automatically.
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="chip chip-red text-sm" style={{ borderRadius: 8, padding: "10px 14px", display: "block" }}>
          ⚠ {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={!input.trim() || loading}
        className="btn-primary w-full"
        style={{
          fontSize: 14,
          padding: "13px",
          opacity: (!input.trim() || loading) ? 0.45 : 1,
          background:  input.trim() && !loading ? "var(--yellow)"  : "var(--surface-2)",
          color:       input.trim() && !loading ? "#0d0d0d"         : "var(--text-muted)",
          boxShadow:   input.trim() && !loading ? "0 4px 0 var(--yellow-dark)" : "none",
          cursor:      input.trim() && !loading ? "pointer" : "not-allowed",
        }}
      >
        {loading ? "⏳ Analysing…" : "Analyze Game →"}
      </button>
    </form>
  );
}
