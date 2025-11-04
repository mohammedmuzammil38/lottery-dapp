"use client";

import { useReadContract } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { useChainId } from "wagmi";
import { useEffect, useState } from "react";

export function ContractStatus() {
  const chainId = useChainId();
  const [retryCount, setRetryCount] = useState(0);
  
  const { data: entranceFee, isLoading, error, refetch } = useReadContract({
    ...raffleContract,
    functionName: "getEntranceFee",
    query: {
      retry: 3,
      retryDelay: 1000,
    },
  });
  
  // Debug logging
  useEffect(() => {
    console.log("ContractStatus Debug:", {
      contractAddress: raffleContract.address,
      chainId,
      entranceFee,
      isLoading,
      error: error?.message || error,
    });
  }, [chainId, entranceFee, isLoading, error]);
  
  // Auto-retry on mount if error
  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        console.log(`Retrying contract read (attempt ${retryCount + 1}/3)...`);
        refetch();
        setRetryCount(prev => prev + 1);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, refetch]);

  if (chainId !== 31337 && chainId !== 11155111) {
    return (
      <div className="text-xs text-yellow-400 p-2 bg-yellow-500/10 rounded">
        ⚠️ Unsupported network (Chain ID: {chainId})
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-xs text-red-400 p-2 bg-red-500/10 rounded">
        ❌ Contract not found at {raffleContract.address.slice(0, 10)}...
        <br />
        {chainId === 31337 && (
          <>
            <div className="mt-1 text-yellow-400">
              💡 Make sure:
            </div>
            <ul className="list-disc list-inside mt-1 text-xs space-y-1">
              <li>Anvil is running: <code className="bg-black/20 px-1 rounded">make anvil</code></li>
              <li>Contract deployed: <code className="bg-black/20 px-1 rounded">make deploy-anvil</code></li>
              <li>Address in .env.local matches deployment</li>
              <li>Frontend server restarted after .env.local change</li>
            </ul>
          </>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-xs text-muted p-2">
        ⏳ Loading contract...
      </div>
    );
  }

  return (
    <div className="text-xs text-success p-2 bg-green-500/10 rounded">
      ✅ Contract connected
    </div>
  );
}

