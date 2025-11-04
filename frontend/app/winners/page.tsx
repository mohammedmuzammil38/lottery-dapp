"use client";

import { useReadContract, useWatchContractEvent } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { formatAddress } from "@/lib/utils";
import { useState } from "react";

interface Winner {
  address: string;
  timestamp: number;
}

export default function WinnersPage() {
  const { data: recentWinner } = useReadContract({
    ...raffleContract,
    functionName: "getRecentWinner",
  });

  const [winners, setWinners] = useState<Winner[]>([]);

  useWatchContractEvent({
    ...raffleContract,
    eventName: "WinnerPicked",
    onLogs(logs: any) {
      logs.forEach((log: any) => {
        if (log.args && log.args.player) {
          setWinners((prev) => [
            {
              address: log.args.player as string,
              timestamp: Date.now(),
            },
            ...prev,
          ]);
        }
      });
    },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🏆</div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          <span className="gradient-text">Winners</span>
        </h1>
        <p className="text-muted text-lg">
          Past winners and transparency
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="card mb-6 glow-accent">
          {recentWinner && typeof recentWinner === 'string' && recentWinner !== "0x0000000000000000000000000000000000000000" ? (
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <div className="text-muted mb-3 text-lg">Most Recent Winner</div>
              <div className="text-3xl font-mono text-primary mb-4 font-bold">
                {formatAddress(recentWinner)}
              </div>
              <a
                href={`https://sepolia.etherscan.io/address/${recentWinner}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-2"
              >
                <span>View on Etherscan</span>
                <span>→</span>
              </a>
            </div>
          ) : (
            <div className="text-center text-muted py-8">
              <div className="text-5xl mb-3">🎯</div>
              <p>No winners yet</p>
            </div>
          )}
        </div>

        <div className="card mb-6">
          <h2 className="text-2xl font-bold gradient-text mb-6 flex items-center gap-2">
            <span>📋</span>
            <span>All Winners</span>
          </h2>
          {winners.length === 0 && (!recentWinner || typeof recentWinner !== 'string' || recentWinner === "0x0000000000000000000000000000000000000000") ? (
            <div className="text-center text-muted py-12">
              <div className="text-5xl mb-3">📭</div>
              <p>No winners recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentWinner && typeof recentWinner === 'string' && recentWinner !== "0x0000000000000000000000000000000000000000" ? (
                <div className="flex items-center justify-between p-4 bg-[var(--bg)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors border-2 border-success/30">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">👑</span>
                    <span className="font-mono text-primary font-semibold text-lg">
                      {formatAddress(recentWinner)}
                    </span>
                  </div>
                  <span className="badge glow">Recent</span>
                </div>
              ) : null}
              {winners.map((winner, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-[var(--bg)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🏅</span>
                    <span className="font-mono text-primary">
                      {formatAddress(winner.address)}
                    </span>
                  </div>
                  <span className="text-sm text-muted">
                    {new Date(winner.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold gradient-text mb-6 flex items-center gap-2">
            <span>🔍</span>
            <span>Transparency</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[var(--bg)] rounded-lg">
              <div className="text-3xl mb-2">✅</div>
              <div className="font-semibold mb-1 text-primary">Verifiable Randomness</div>
              <div className="text-sm text-muted">Chainlink VRF ensures true randomness</div>
            </div>
            <div className="p-4 bg-[var(--bg)] rounded-lg">
              <div className="text-3xl mb-2">✅</div>
              <div className="font-semibold mb-1 text-accent">On-Chain Records</div>
              <div className="text-sm text-muted">All transactions on Etherscan</div>
            </div>
            <div className="p-4 bg-[var(--bg)] rounded-lg">
              <div className="text-3xl mb-2">✅</div>
              <div className="font-semibold mb-1 text-success">Automatic Payouts</div>
              <div className="text-sm text-muted">Winners paid automatically</div>
            </div>
            <div className="p-4 bg-[var(--bg)] rounded-lg">
              <div className="text-3xl mb-2">✅</div>
              <div className="font-semibold mb-1 text-primary">Fair Fees</div>
              <div className="text-sm text-muted">5% platform, 95% to winner</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
