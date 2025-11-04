"use client";

import { useReadContract } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { RaffleCard } from "@/components/RaffleCard";
import { Timer } from "@/components/Timer";
import { useAccount } from "wagmi";

export default function PlayPage() {
  const { isConnected } = useAccount();

  const { data: lastTimestamp } = useReadContract({
    ...raffleContract,
    functionName: "getLastTimeStamp",
  });

  const { data: interval } = useReadContract({
    ...raffleContract,
    functionName: "getInterval",
  });

  const nextDrawTimestamp =
    lastTimestamp && interval
      ? Number(lastTimestamp) + Number(interval)
      : 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🎲</div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          <span className="gradient-text">Play</span> <span className="text-accent">Raffle</span>
        </h1>
        <p className="text-muted text-lg">
          Enter the raffle and compete for the jackpot
        </p>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="card glow">
            <div className="text-center mb-4">
              <div className="text-5xl mb-3">⏰</div>
              <h2 className="text-2xl font-bold gradient-text">
                Next Draw
              </h2>
            </div>
            {nextDrawTimestamp > 0 ? (
              <Timer targetTimestamp={nextDrawTimestamp} />
            ) : (
              <div className="text-center text-muted py-8">
                <span className="animate-spin">⏳</span> Loading...
              </div>
            )}
          </div>

          <div className="card glow-accent">
            <div className="text-center mb-4">
              <div className="text-5xl mb-3">📊</div>
              <h2 className="text-2xl font-bold text-accent">
                Prize Split
              </h2>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-[var(--bg)] rounded-lg">
                <div className="flex items-center gap-2">
                  <span>🎁</span>
                  <span className="text-muted">Winner Prize</span>
                </div>
                <span className="font-bold text-success text-xl">95%</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-[var(--bg)] rounded-lg">
                <div className="flex items-center gap-2">
                  <span>💼</span>
                  <span className="text-muted">Platform Fee</span>
                </div>
                <span className="font-bold text-primary text-xl">5%</span>
              </div>
              <div className="pt-4 border-t border-[var(--border)]">
                <div className="flex items-center justify-center gap-2 text-muted mb-2">
                  <span>⏱️</span>
                  <span>Draw Interval</span>
                </div>
                <div className="font-bold text-xl text-center">Every 30 seconds</div>
              </div>
            </div>
          </div>
        </div>

        <RaffleCard />

        {!isConnected && (
          <div className="card mt-6 text-center glow">
            <div className="text-4xl mb-3">🔒</div>
            <p className="text-muted text-lg">
              Connect your wallet to enter the raffle
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
