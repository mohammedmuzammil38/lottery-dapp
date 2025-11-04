"use client";

import { useChainId, useAccount } from "wagmi";

export function NetworkIndicator() {
  const chainId = useChainId();
  const { isConnected } = useAccount();

  if (!isConnected) return null;

  const networkName = chainId === 31337 ? "Anvil (Local)" : chainId === 11155111 ? "Sepolia" : `Chain ${chainId}`;

  return (
    <div className="badge text-xs">
      🌐 {networkName}
    </div>
  );
}

