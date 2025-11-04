// Contract addresses and configuration
export const RAFFLE_ADDRESS = process.env.NEXT_PUBLIC_RAFFLE_ADDRESS || "0xC60674209b7d14C1B2d0a00740beEfDdf7d4B4f6";
export const CHAIN_ID = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "11155111"); // Sepolia
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "";
export const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";

// Anvil/Localhost chain configuration
export const anvil = {
  id: 31337,
  name: "Anvil",
  network: "anvil",
  nativeCurrency: {
    decimals: 18,
    name: "Ether",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: ["http://localhost:8545"],
    },
    public: {
      http: ["http://localhost:8545"],
    },
  },
  testnet: true,
};

// Sepolia chain configuration
export const sepolia = {
  id: 11155111,
  name: "Sepolia",
  network: "sepolia",
  nativeCurrency: {
    decimals: 18,
    name: "Ether",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: [RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"],
    },
    public: {
      http: [RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"],
    },
  },
  blockExplorers: {
    default: {
      name: "Etherscan",
      url: "https://sepolia.etherscan.io",
    },
  },
  testnet: true,
};

