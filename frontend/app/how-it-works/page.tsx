"use client";

import Link from "next/link";

export default function HowItWorksPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-bold gold-text mb-4 pulse-neon">
          📖 How It Works
        </h1>
        <p className="text-xl text-gray-300">
          Simple, transparent, and fair
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Step-by-Step */}
        <div className="glass-effect rounded-lg p-8 glow-border mb-12">
          <h2 className="text-3xl font-bold gold-text mb-6">Step-by-Step Process</h2>
          <div className="space-y-8">
            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500 text-black font-bold text-xl flex items-center justify-center">
                1
              </div>
              <div>
                <h3 className="text-xl font-bold neon-cyan mb-2">Connect Your Wallet</h3>
                <p className="text-gray-300">
                  Connect using MetaMask, WalletConnect, or any Web3 wallet. Make sure you're on
                  the Sepolia testnet and have some test ETH.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500 text-black font-bold text-xl flex items-center justify-center">
                2
              </div>
              <div>
                <h3 className="text-xl font-bold neon-cyan mb-2">Enter the Raffle</h3>
                <p className="text-gray-300">
                  Pay the entrance fee (0.01 ETH) to enter the current raffle round. Your address
                  is automatically added to the player pool.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500 text-black font-bold text-xl flex items-center justify-center">
                3
              </div>
              <div>
                <h3 className="text-xl font-bold neon-cyan mb-2">Wait for the Draw</h3>
                <p className="text-gray-300">
                  Chainlink Automation monitors the contract. When the interval (30 seconds on testnet)
                  has passed and there are players, it automatically triggers the draw.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500 text-black font-bold text-xl flex items-center justify-center">
                4
              </div>
              <div>
                <h3 className="text-xl font-bold neon-cyan mb-2">Random Selection</h3>
                <p className="text-gray-300">
                  Chainlink VRF (Verifiable Random Function) provides cryptographically secure
                  randomness. The winner is selected using modulo arithmetic on the random number.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500 text-black font-bold text-xl flex items-center justify-center">
                5
              </div>
              <div>
                <h3 className="text-xl font-bold neon-cyan mb-2">Automatic Payout</h3>
                <p className="text-gray-300">
                  The winner receives 95% of the pot automatically. The platform fee (5%) goes to
                  the platform owner. The raffle resets and a new round begins.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="glass-effect rounded-lg p-8 glow-border mb-12">
          <h2 className="text-3xl font-bold gold-text mb-6">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">How is randomness ensured?</h3>
              <p className="text-gray-300">
                We use Chainlink VRF (Verifiable Random Function), which provides cryptographically
                secure randomness that can be verified on-chain. This ensures fair and transparent
                winner selection.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">What happens if I'm the winner?</h3>
              <p className="text-gray-300">
                You automatically receive 95% of the pot directly to your wallet. No manual
                intervention is needed. The transaction is recorded on the blockchain.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">What is the platform fee?</h3>
              <p className="text-gray-300">
                The platform fee is 5% of each pot. This is transparent and can be verified on-chain.
                The owner can adjust this fee (up to 10% max) if needed.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">How often are draws?</h3>
              <p className="text-gray-300">
                On the testnet (Sepolia), draws occur every 30 seconds if there are players and
                sufficient balance. On mainnet, this interval can be configured differently.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">Is this safe?</h3>
              <p className="text-gray-300">
                Yes! The smart contract is deployed on-chain and verified. All code is open-source
                and can be audited. We use industry-standard Chainlink oracles for randomness and
                automation.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold neon-cyan mb-2">Can I see past winners?</h3>
              <p className="text-gray-300">
                Yes! Check the{" "}
                <Link href="/winners" className="text-cyan-400 hover:text-cyan-300 underline">
                  Live Winners
                </Link>{" "}
                page to see all past winners and verify transactions on Etherscan.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/play"
            className="luxury-button text-xl px-12 py-4 inline-block"
          >
            Ready to Play? Enter Now
          </Link>
        </div>
      </div>
    </div>
  );
}

