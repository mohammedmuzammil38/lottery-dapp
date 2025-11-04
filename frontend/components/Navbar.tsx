"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletConnect } from "./WalletConnect";
import { NetworkIndicator } from "./NetworkIndicator";

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/play", label: "Play", icon: "🎲" },
    { href: "/winners", label: "Winners", icon: "🏆" },
  ];

  return (
    <nav className="border-b border-[var(--border)] bg-[var(--bg-card)]/80 backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold gradient-text flex items-center gap-2">
            <span className="text-3xl">🎰</span>
            <span>Raffle</span>
          </Link>
          
          <div className="flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                  pathname === link.href
                    ? "bg-[var(--primary)]/20 text-[var(--primary-light)] font-semibold"
                    : "text-muted hover:text-[var(--text)] hover:bg-[var(--bg-hover)]"
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
            
            <NetworkIndicator />
            <WalletConnect />
          </div>
        </div>
      </div>
    </nav>
  );
}
