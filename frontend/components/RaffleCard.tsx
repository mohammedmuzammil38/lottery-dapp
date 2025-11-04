"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useChainId } from "wagmi";
import { raffleContract } from "@/lib/contract";
import { formatUnits } from "viem";
import { useBalance } from "wagmi";
import { useEffect, useState } from "react";
import { ContractStatus } from "./ContractStatus";

export function RaffleCard() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed, error: confirmError } = useWaitForTransactionReceipt({ 
    hash,
    timeout: chainId === 31337 ? 10000 : 30000, // Shorter timeout for localhost
  });
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'confirming' | 'success' | 'error'>('idle');
  
  const { data: contractBalance } = useBalance({
    address: raffleContract.address,
  });

  const { data: entranceFee } = useReadContract({
    ...raffleContract,
    functionName: "getEntranceFee",
  });

  const { data: numPlayers } = useReadContract({
    ...raffleContract,
    functionName: "getNumberOfPlayers",
  });

  // Reset status when transaction completes
  useEffect(() => {
    if (isConfirmed) {
      setTxStatus('success');
      // Reset after 3 seconds
      setTimeout(() => setTxStatus('idle'), 3000);
    } else if (confirmError || writeError) {
      setTxStatus('error');
      setTimeout(() => setTxStatus('idle'), 5000);
    } else if (isPending) {
      setTxStatus('pending');
    } else if (isConfirming) {
      setTxStatus('confirming');
    } else if (hash && !isConfirming && !isConfirmed) {
      setTxStatus('confirming');
    }
  }, [isPending, isConfirming, isConfirmed, confirmError, writeError, hash]);

  const handleEnter = async () => {
    console.log("Enter Raffle clicked");
    console.log("isConnected:", isConnected);
    console.log("entranceFee:", entranceFee);
    console.log("contract address:", raffleContract.address);
    console.log("chainId:", chainId);

    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }

    if (!entranceFee || typeof entranceFee !== 'bigint') {
      alert("Entrance fee not loaded. Please wait...");
      console.error("Entrance fee issue:", entranceFee);
      return;
    }

    if (!raffleContract.address || raffleContract.address === "0x0000000000000000000000000000000000000000") {
      alert("Contract address not configured. Please check your .env.local file");
      return;
    }

    setTxStatus('pending');
    try {
      console.log("Calling writeContract with:", {
        address: raffleContract.address,
        functionName: "enterRaffle",
        value: entranceFee.toString(),
      });
      
      const result = await writeContract({
        ...raffleContract,
        functionName: "enterRaffle",
        value: entranceFee,
      });
      
      console.log("Transaction sent successfully:", result);
    } catch (error: any) {
      console.error("Error entering raffle:", error);
      setTxStatus('error');
      
      // Show user-friendly error
      let errorMessage = "Transaction failed";
      if (error?.message) {
        errorMessage = error.message;
        if (error.message.includes("user rejected")) {
          errorMessage = "Transaction rejected by user";
        } else if (error.message.includes("insufficient funds")) {
          errorMessage = "Insufficient balance. You need more ETH.";
        } else if (error.message.includes("execution reverted")) {
          errorMessage = "Transaction reverted. Check if raffle is open.";
        }
      }
      alert(errorMessage);
    }
  };

  const entranceFeeEth = entranceFee && typeof entranceFee === 'bigint' ? formatUnits(entranceFee, 18) : "0.01";
  const potBalance = contractBalance ? formatUnits(contractBalance.value, 18) : "0";

  return (
    <div className="card max-w-lg mx-auto glow">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold gradient-text mb-2">
          Enter Raffle
        </h2>
        <p className="text-muted">Join the next draw</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="stat-card">
            <div className="text-3xl mb-2">💰</div>
            <div className="text-2xl font-bold text-primary mb-1">
              {entranceFeeEth} ETH
            </div>
            <div className="text-sm text-muted">Entry Fee</div>
          </div>

          <div className="stat-card">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-2xl font-bold text-accent mb-1">
              {numPlayers?.toString() || "0"}
            </div>
            <div className="text-sm text-muted">Players</div>
          </div>
        </div>

        <div className="stat-card glow-accent border-2 border-[var(--accent)]/30">
          <div className="text-4xl mb-3">🎁</div>
          <div className="text-sm text-muted mb-2">Current Pot</div>
          <div className="text-4xl font-bold gradient-text">
            {parseFloat(potBalance).toFixed(4)} ETH
          </div>
          <div className="text-xs text-muted mt-2">
            95% to winner • 5% platform fee
          </div>
        </div>

        {/* Contract Status */}
        <ContractStatus />

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="text-xs text-muted p-2 bg-[var(--bg)] rounded text-left">
            <div>Contract: {raffleContract.address.slice(0, 10)}...</div>
            <div>Chain: {chainId}</div>
            <div>Fee: {entranceFee?.toString() || "loading..."}</div>
            <div>Connected: {isConnected ? "Yes" : "No"}</div>
          </div>
        )}

        {!isConnected ? (
          <div className="text-center py-6 text-muted">
            <div className="text-4xl mb-3">🔒</div>
            <p>Connect wallet to enter</p>
          </div>
        ) : !entranceFee || typeof entranceFee !== 'bigint' ? (
          <div className="text-center py-6 text-muted">
            <div className="text-4xl mb-3">⏳</div>
            <p>Loading entrance fee...</p>
            <p className="text-xs mt-2">If this persists, check contract address</p>
          </div>
        ) : (
          <>
            <button
              onClick={handleEnter}
              disabled={isPending || isConfirming || txStatus === 'pending' || txStatus === 'confirming'}
              className="btn btn-accent w-full py-4 text-lg"
              style={{ cursor: isPending || isConfirming ? 'wait' : 'pointer' }}
            >
              {txStatus === 'pending' || isPending ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Waiting for signature...
                </>
              ) : txStatus === 'confirming' || isConfirming ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Confirming...
                </>
              ) : txStatus === 'success' || isConfirmed ? (
                <>
                  <span>✅</span>
                  Entered!
                </>
              ) : txStatus === 'error' ? (
                <>
                  <span>❌</span>
                  Try Again
                </>
              ) : (
                <>
                  <span>🎯</span>
                  Enter Raffle
                </>
              )}
            </button>

            {hash && (
              <div className="text-center text-xs text-muted mt-2">
                Tx: {hash.slice(0, 10)}...{hash.slice(-8)}
              </div>
            )}

            {txStatus === 'pending' && (
              <div className="text-center text-sm text-primary pulse">
                Please confirm in MetaMask...
              </div>
            )}

            {txStatus === 'confirming' && (
              <div className="text-center text-sm text-accent pulse">
                {chainId === 31337 ? "Mining on local network..." : "Waiting for confirmation..."}
              </div>
            )}

            {txStatus === 'success' && (
              <div className="text-center text-sm text-success">
                <span className="text-xl">🎉</span> Successfully entered!
              </div>
            )}

            {(writeError || confirmError) && (
              <div className="text-center text-sm text-red-400 p-3 bg-red-500/10 rounded-lg">
                <div className="font-semibold mb-1">⚠️ Transaction Error</div>
                <div className="text-xs">
                  {writeError?.message || confirmError?.message || "Transaction failed"}
                </div>
                {(writeError as any)?.shortMessage && (
                  <div className="text-xs mt-1">
                    {(writeError as any).shortMessage}
                  </div>
                )}
              </div>
            )}

            {chainId === 31337 && (
              <div className="text-center text-xs text-muted mt-2">
                🧪 Testing on localhost (Anvil)
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
