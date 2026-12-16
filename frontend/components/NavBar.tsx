"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import LogoMark from "@/components/LogoMark";

export default function NavBar() {
  const { user, logout, loading } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(13,13,13,0.88)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="max-w-7xl mx-auto flex items-center justify-between"
        style={{ padding: "0 24px", height: 60 }}
      >
        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-2.5" style={{ textDecoration: "none" }}>
          <LogoMark size={18} color="var(--yellow)" />
          <span
            className="font-pixel"
            style={{
              color: "var(--yellow)",
              fontSize: 12,
              textShadow: "0 0 20px var(--yellow-glow)",
            }}
          >
            SochMate
          </span>
          <span
            className="star-a"
            style={{ color: "var(--yellow)", fontSize: 10, marginLeft: 2 }}
            aria-hidden="true"
          >
            ✦
          </span>
        </Link>

        {/* ── Centre nav (desktop) ── */}
        {!loading && user && (
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            <NavLink href="/games"    active={pathname === "/games"}>My Games</NavLink>
            <NavLink href="/openings" active={pathname === "/openings"}>Openings</NavLink>
            <NavLink href="/gambits"  active={pathname === "/gambits"}>Gambits</NavLink>
            <NavLink href="/drills"   active={pathname === "/drills"}>Drills</NavLink>
          </nav>
        )}

        {/* ── Right: auth ── */}
        <div className="flex items-center gap-3">
          {!loading && (
            <>
              {user ? (
                <>
                  {/* User pill */}
                  <span
                    className="hidden sm:flex items-center gap-1.5 chip chip-gray"
                    style={{ fontSize: 11, borderRadius: 20 }}
                  >
                    <span style={{ fontSize: 14 }}>♟</span>
                    {user.username ?? user.email?.split("@")[0]}
                  </span>

                  {/* Mobile nav links */}
                  <div className="flex md:hidden items-center gap-1">
                    <NavLink href="/games"    active={pathname === "/games"}>Games</NavLink>
                    <NavLink href="/openings" active={pathname === "/openings"}>Openings</NavLink>
                    <NavLink href="/gambits"  active={pathname === "/gambits"}>Gambits</NavLink>
                    <NavLink href="/drills"   active={pathname === "/drills"}>Drills</NavLink>
                  </div>

                  <button
                    onClick={() => { logout(); router.push("/"); }}
                    className="btn-secondary"
                    style={{ fontSize: 12, padding: "7px 16px" }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-semibold"
                    style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "0 4px" }}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="btn-primary"
                    style={{ fontSize: 13, padding: "9px 20px" }}
                  >
                    Join free ♟
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      style={{ textDecoration: "none" }}
    >
      <span
        className="text-sm font-semibold inline-flex items-center px-3 py-1.5 rounded-lg transition-colors"
        style={{
          color:      active ? "var(--yellow)"         : "var(--text-secondary)",
          background: active ? "rgba(255,222,89,0.08)" : "transparent",
          textShadow: active ? "0 0 12px var(--yellow-glow)" : "none",
        }}
      >
        {children}
      </span>
    </Link>
  );
}
