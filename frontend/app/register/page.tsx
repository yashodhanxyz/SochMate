"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export default function RegisterPage() {
  const { register, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  if (!authLoading && user) { router.replace("/games"); return null; }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    try { await register(email, password, username || undefined); router.push("/"); }
    catch (err) { setError(err instanceof Error ? err.message : "Registration failed."); setLoading(false); }
  }

  return (
    <div className="flex items-center justify-center" style={{ minHeight: "80vh" }}>
      <div className="w-full flex flex-col items-center gap-8" style={{ maxWidth: 400 }}>

        {/* Header */}
        <div className="text-center flex flex-col items-center gap-3">
          <span className="star-b text-3xl" style={{ color: "var(--purple)" }} aria-hidden>★</span>
          <h1 className="font-pixel" style={{ color: "var(--yellow)", fontSize: 13, lineHeight: 1.9 }}>
            Join the Adventure
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Start tracking your chess improvement
          </p>
        </div>

        {/* Card */}
        <div
          className="card w-full flex flex-col gap-5"
          style={{ padding: 28, border: "1.5px solid var(--border-2)" }}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field label="Email"              type="email"    value={email}    onChange={setEmail}    disabled={loading} autoComplete="email"        required />
            <Field label="Username (optional)" type="text"   value={username} onChange={setUsername} disabled={loading} autoComplete="username"     required={false} />
            <div className="flex flex-col gap-1">
              <Field label="Password" type="password" value={password} onChange={setPassword} disabled={loading} autoComplete="new-password" required />
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>⋆ At least 8 characters</p>
            </div>

            {error && (
              <div className="chip chip-red text-sm" style={{ borderRadius: 8, padding: "10px 14px", display: "block" }}>
                ⚠ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="btn-primary w-full"
              style={{
                fontSize: 14, padding: "13px",
                opacity: (loading || !email || !password) ? 0.45 : 1,
                background:  !loading && email && password ? "var(--yellow)"  : "var(--surface-2)",
                color:       !loading && email && password ? "#0d0d0d"         : "var(--text-muted)",
                boxShadow:   !loading && email && password ? "0 4px 0 var(--yellow-dark)" : "none",
                cursor:      !loading && email && password ? "pointer" : "not-allowed",
              }}
            >
              {loading ? "Creating account…" : "Create account ♟"}
            </button>
          </form>

          <Divider />
          <GoogleSignInButton onError={setError} />

          <p className="text-sm text-center" style={{ color: "var(--text-secondary)" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "var(--yellow)", textDecoration: "none", fontWeight: 700 }}>
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 section-divider" />
      <span className="font-pixel" style={{ color: "var(--text-muted)", fontSize: 9 }}>or</span>
      <div className="flex-1 section-divider" />
    </div>
  );
}

function Field({ label, type, value, onChange, disabled, autoComplete, required }: {
  label: string; type: string; value: string; onChange: (v: string) => void;
  disabled: boolean; autoComplete?: string; required: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>
        {label}
      </label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        disabled={disabled} autoComplete={autoComplete} required={required}
        className="pixel-input w-full"
      />
    </div>
  );
}
