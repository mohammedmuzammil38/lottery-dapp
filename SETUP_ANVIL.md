# Setting Up Anvil for Testing

## Step 1: Start Anvil

In one terminal, start Anvil:
```bash
make anvil
# or
anvil
```

This will start Anvil on `http://localhost:8545` with Chain ID `31337`.

## Step 2: Deploy Contract to Anvil

In another terminal, deploy the contract:
```bash
make deploy-anvil
```

This will:
- Deploy the Raffle contract
- Create a VRF subscription
- Fund the subscription
- Add the contract as a consumer

## Step 3: Get the Contract Address

After deployment, you'll see output like:
```
== Return ==
0: contract Raffle 0xYourContractAddress...
```

Copy the contract address.

## Step 4: Update Frontend .env.local

Edit `frontend/.env.local`:
```bash
NEXT_PUBLIC_RAFFLE_ADDRESS=0xYourContractAddressFromStep3
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
```

## Step 5: Add Anvil to MetaMask

1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Enter:
   - Network name: `Anvil`
   - RPC URL: `http://localhost:8545`
   - Chain ID: `31337`
   - Currency symbol: `ETH`
4. Save

## Step 6: Import Anvil Account to MetaMask

Anvil uses default accounts. Import one:
1. MetaMask → Account menu → Import account
2. Enter private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
3. This account has 10,000 ETH on Anvil

## Step 7: Test the Website

1. Make sure Anvil is running
2. Make sure contract is deployed
3. Refresh the website (http://localhost:3000)
4. Connect MetaMask (should show Anvil network)
5. Click "Enter Raffle"

## Troubleshooting

**"Contract not found" error:**
- Make sure contract is deployed: `make deploy-anvil`
- Check contract address in `.env.local` matches deployment
- Restart frontend dev server after updating `.env.local`

**"Transaction failed" error:**
- Make sure you're on Anvil network in MetaMask
- Check you have ETH (Anvil accounts have 10,000 ETH)
- Make sure Anvil is running

**"Button doesn't work":**
- Open browser console (F12) to see errors
- Check the debug info in the RaffleCard component
- Verify contract address is correct

**"Waiting for confirmation..." stuck:**
- Check MetaMask for pending transactions
- Try refreshing the page
- Check Anvil is still running

