"use client";

import { useReadContract, useWatchContractEvent } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { formatAddress } from "@/lib/utils";
import { useEffect, useState } from "react";
import { formatUnits } from "viem";

interface Winner {
  address: string;
  prize: bigint;
  timestamp: number;
}

export function WinnerList() {
  const { data: recentWinner } = useReadContract({
    ...raffleContract,
    functionName: "getRecentWinner",
  });

  const [winners, setWinners] = useState<Winner[]>([]);

  useWatchContractEvent({
    ...raffleContract,
    eventName: "WinnerPicked",
    onLogs(logs) {
      logs.forEach((log: any) => {
        if (log.args && log.args.player) {
          setWinners((prev) => [
            {
              address: log.args.player as string,
              prize: BigInt(0), // Would need to track this separately
              timestamp: Date.now(),
            },
            ...prev,
          ]);
        }
      });
    },
  });

  return (
    <div className="glass-effect rounded-lg p-8 glow-border">
      <h2 className="text-3xl font-bold gold-text mb-6 text-center">
        🏆 Past Winners
      </h2>

      {recentWinner && typeof recentWinner === 'string' && recentWinner !== "0x0000000000000000000000000000000000000000" ? (
        <div className="mb-8">
          <div className="text-center mb-4">
            <div className="text-yellow-400 text-sm mb-2">Most Recent Winner</div>
            <div className="text-2xl font-bold neon-cyan font-mono">
              {formatAddress(recentWinner)}
            </div>
          </div>
        </div>
      ) : null}

      {winners.length === 0 && (!recentWinner || recentWinner === "0x0000000000000000000000000000000000000000") ? (
        <div className="text-center text-gray-400 py-8">
          No winners yet. Be the first!
        </div>
      ) : (
        <div className="space-y-4">
          {winners.map((winner, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 rounded glow-border-cyan"
            >
              <div className="font-mono text-cyan-400">
                {formatAddress(winner.address)}
              </div>
              <div className="text-yellow-400">
                {winner.prize > 0 ? `${formatUnits(winner.prize, 18)} ETH` : "Winner"}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 text-center text-gray-400 text-sm">
        <p>All winners are selected using Chainlink VRF</p>
        <p className="mt-2">100% transparent and verifiable</p>
      </div>
    </div>
  );
}

