"use client";

import Link from "next/link";
import { useReadContract } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { formatUnits } from "viem";
import { useBalance } from "wagmi";

export default function Home() {
  const { data: numPlayers } = useReadContract({
    ...raffleContract,
    functionName: "getNumberOfPlayers",
  });

  const { data: recentWinner } = useReadContract({
    ...raffleContract,
    functionName: "getRecentWinner",
  });

  const { data: entranceFee } = useReadContract({
    ...raffleContract,
    functionName: "getEntranceFee",
  });

  const { data: contractBalance } = useBalance({
    address: raffleContract.address,
  });

  const potBalance = contractBalance ? formatUnits(contractBalance.value, 18) : "0";
  const entranceFeeEth = entranceFee && typeof entranceFee === 'bigint' ? formatUnits(entranceFee, 18) : "0.01";

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <div className="text-7xl mb-6 animate-bounce">🎰</div>
        <h1 className="text-6xl md:text-7xl font-bold mb-6">
          <span className="gradient-text">Decentralized</span>
          <br />
          <span className="text-accent">Raffle</span>
        </h1>
        <p className="text-xl text-muted max-w-2xl mx-auto mb-8">
          Fair, transparent, and verifiably random lottery
          <br />
          <span className="text-primary">Powered by Chainlink VRF & Automation</span>
        </p>
        <Link href="/play" className="btn btn-accent text-lg px-8 py-4 inline-flex items-center gap-2">
          <span className="text-2xl">🎲</span>
          <span>Play Now</span>
          <span>→</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="stat-card glow">
          <div className="text-5xl mb-4">👥</div>
          <div className="text-4xl font-bold gradient-text mb-2">
            {numPlayers?.toString() || "0"}
          </div>
          <div className="text-muted">Active Players</div>
        </div>

        <div className="stat-card glow">
          <div className="text-5xl mb-4">💎</div>
          <div className="text-4xl font-bold text-primary mb-2">
            {entranceFeeEth} ETH
          </div>
          <div className="text-muted">Entry Fee</div>
        </div>

        <div className="stat-card glow-accent">
          <div className="text-5xl mb-4">🎁</div>
          <div className="text-4xl font-bold text-accent mb-2">
            {parseFloat(potBalance).toFixed(3)} ETH
          </div>
          <div className="text-muted">Current Pot</div>
        </div>
      </div>

      <div className="card max-w-3xl mx-auto mb-8">
        <h2 className="text-3xl font-bold gradient-text mb-8 text-center">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex gap-4 p-4 rounded-lg bg-[var(--bg)] hover:bg-[var(--bg-hover)] transition-colors">
            <div className="text-4xl">1️⃣</div>
            <div>
              <h3 className="font-semibold mb-1 text-primary">Connect Wallet</h3>
              <p className="text-muted text-sm">MetaMask on Sepolia testnet</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 rounded-lg bg-[var(--bg)] hover:bg-[var(--bg-hover)] transition-colors">
            <div className="text-4xl">2️⃣</div>
            <div>
              <h3 className="font-semibold mb-1 text-accent">Enter Raffle</h3>
              <p className="text-muted text-sm">Pay entrance fee to join</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 rounded-lg bg-[var(--bg)] hover:bg-[var(--bg-hover)] transition-colors">
            <div className="text-4xl">3️⃣</div>
            <div>
              <h3 className="font-semibold mb-1 text-primary">Auto Draw</h3>
              <p className="text-muted text-sm">Chainlink Automation triggers</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 rounded-lg bg-[var(--bg)] hover:bg-[var(--bg-hover)] transition-colors">
            <div className="text-4xl">4️⃣</div>
            <div>
              <h3 className="font-semibold mb-1 text-success">Winner Selected</h3>
              <p className="text-muted text-sm">Chainlink VRF randomness</p>
            </div>
          </div>
        </div>
      </div>

      {recentWinner && typeof recentWinner === 'string' && recentWinner !== "0x0000000000000000000000000000000000000000" ? (
        <div className="card max-w-2xl mx-auto text-center glow-accent">
          <div className="text-5xl mb-4">🏆</div>
          <div className="text-muted mb-3">Recent Winner</div>
          <div className="font-mono text-2xl text-primary mb-4">
            {recentWinner.slice(0, 6)}...{recentWinner.slice(-4)}
          </div>
          <Link href="/winners" className="text-primary hover:underline inline-flex items-center gap-2">
            <span>View all winners</span>
            <span>→</span>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
