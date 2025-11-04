# Luxury Casino Lottery - Frontend

Premium Web3 lottery platform frontend built with Next.js, wagmi, and Tailwind CSS.

## Features

- 🎰 Luxury casino-themed UI (black, gold, neon)
- 🔌 MetaMask and WalletConnect support
- 📊 Real-time contract data display
- ⏱️ Countdown timer for next draw
- 🏆 Winners list with transparency
- 📱 Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```bash
cp .env.local.example .env.local
```

3. Update `.env.local` with your values:
```
NEXT_PUBLIC_RAFFLE_ADDRESS=0xYourContractAddress
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

4. Get WalletConnect Project ID:
   - Visit https://cloud.walletconnect.com
   - Create a new project
   - Copy the Project ID

5. Run development server:
```bash
npm run dev
```

6. Build for production:
```bash
npm run build
npm start
```

## Pages

- **Home** (`/`) - Landing page with stats and trust indicators
- **Play** (`/play`) - Enter raffle, view pot, countdown timer
- **Winners** (`/winners`) - Past winners list and transparency info
- **How It Works** (`/how-it-works`) - Step-by-step explanation and FAQ

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- wagmi v2
- viem
- Tailwind CSS
- Framer Motion (for animations)

## Contract Integration

The frontend connects to the Raffle smart contract deployed on Sepolia testnet. Make sure:
- Contract is deployed and verified
- Contract address matches `.env.local`
- You're connected to Sepolia network
- You have test ETH for transactions

## Notes

- MetaMask SDK warnings during build are expected (SSR context)
- WalletConnect requires a valid Project ID
- Contract ABI is automatically extracted from Foundry build output
