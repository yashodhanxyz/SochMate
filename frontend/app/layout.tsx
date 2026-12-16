import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import GoogleProvider from "@/components/GoogleProvider";
import NavBar from "@/components/NavBar";
import "./globals.css";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SochMate — Start Your Chess Adventure ⋆˙⟡",
  description: "Analyze games with Stockfish, master openings, and level up your chess — one move at a time.",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={pressStart.variable}>
      <body className="min-h-screen antialiased">
        <GoogleProvider>
          <AuthProvider>
            <NavBar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>
          </AuthProvider>
        </GoogleProvider>
      </body>
    </html>
  );
}
