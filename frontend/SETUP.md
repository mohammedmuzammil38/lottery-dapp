# Quick Setup Guide

## ✅ Everything is FREE - No API keys needed!

### 1. Environment Variables (Already Created)
The `.env.local` file is already set up with:
- ✅ Free public RPC endpoint
- ✅ Contract address from your deployment
- ✅ WalletConnect optional (MetaMask only works)

### 2. Start the Server
```bash
npm run dev
```

The server will be available at: **http://localhost:3000**

### 3. Connect Your Wallet
1. Open http://localhost:3000 in your browser
2. Click "Connect MetaMask" in the navbar
3. Make sure you're on **Sepolia Testnet**
4. You need test ETH (get free Sepolia ETH from faucets)

### 4. How to Use

**Home Page (`/`)**
- View current stats (players, entry fee, recent winner)
- Learn about the platform

**Play Page (`/play`)**
- Connect wallet
- Click "Enter Raffle" to join
- View countdown timer for next draw
- See current pot size

**Winners Page (`/winners`)**
- View past winners
- Verify transparency on Etherscan

**How It Works (`/how-it-works`)**
- Step-by-step explanation
- FAQ section

### 5. Get Free Test ETH
If you need Sepolia test ETH:
- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia
- https://sepolia-faucet.pk910.de/

### 6. Verify Contract
Your contract is deployed at:
`0xC60674209b7d14C1B2d0a00740beEfDdf7d4B4f6`

View on Etherscan: https://sepolia.etherscan.io/address/0xC60674209b7d14C1B2d0a00740beEfDdf7d4B4f6

### Troubleshooting

**Server not starting?**
```bash
pkill -f "next dev"
npm run dev
```

**Can't connect wallet?**
- Make sure MetaMask is installed
- Switch to Sepolia testnet
- Refresh the page

**Contract not loading?**
- Check `.env.local` has correct contract address
- Verify contract is deployed on Sepolia
- Check browser console for errors

**Port 3000 already in use?**
```bash
PORT=3001 npm run dev
# Then access http://localhost:3001
```

### Features

✅ **100% Free Setup**
- No paid API keys needed
- Free public RPC endpoints
- MetaMask only (no WalletConnect required)

✅ **Luxury Casino Theme**
- Black, gold, neon design
- Smooth animations
- Responsive layout

✅ **Full Functionality**
- Real-time contract data
- Wallet connection
- Enter raffle
- View winners
- Countdown timer

### Next Steps

1. **Deploy Updated Contract** (if not already done):
   ```bash
   cd ..
   make deploy-sepolia
   ```

2. **Update Contract Address** in `.env.local` if you deploy a new one

3. **Test the Platform**:
   - Connect wallet
   - Enter raffle with test ETH
   - Wait for automatic draw
   - See winner selection

Enjoy your Luxury Casino Lottery! 🎰✨

