"use client";

import { createConfig, http } from "wagmi";
import { sepolia, anvil } from "./constants";
import { metaMask } from "wagmi/connectors";
import { QueryClient } from "@tanstack/react-query";

// Support both Sepolia and Anvil (localhost) for testing
export const config = createConfig({
  chains: [anvil, sepolia],
  connectors: [metaMask()],
  transports: {
    [anvil.id]: http("http://localhost:8545"),
    [sepolia.id]: http(),
  },
});

export const queryClient = new QueryClient();

export { WagmiProvider } from "wagmi";
export { QueryClientProvider } from "@tanstack/react-query";

