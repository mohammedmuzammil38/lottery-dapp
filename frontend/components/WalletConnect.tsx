"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { formatAddress } from "@/lib/utils";
import { useState, useEffect } from "react";

export function WalletConnect() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    if (isConnected || error) {
      setIsConnecting(false);
    }
  }, [isConnected, error]);

  const handleConnect = () => {
    if (isPending || isConnecting || connectors.length === 0) return;
    
    setIsConnecting(true);
    try {
      connect({ connector: connectors[0] });
    } catch (err) {
      console.error("Connection error:", err);
      setIsConnecting(false);
    }
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="badge glow">
          {formatAddress(address)}
        </div>
        <button
          onClick={() => disconnect()}
          className="btn btn-secondary text-sm"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleConnect}
        disabled={isPending || isConnecting || connectors.length === 0}
        className="btn text-sm"
      >
        {isPending || isConnecting ? (
          <>
            <span className="animate-spin">⏳</span>
            Connecting...
          </>
        ) : (
          <>
            <span>🔌</span>
            Connect Wallet
          </>
        )}
      </button>
      {error && (
        <span className="text-xs text-red-400">
          {error.message.includes("pending") 
            ? "Check MetaMask" 
            : "Connection failed"}
        </span>
      )}
    </div>
  );
}
