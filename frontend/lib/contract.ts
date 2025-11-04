import { RAFFLE_ADDRESS } from "./constants";
import raffleAbi from "./raffle-abi.json";

export const raffleContract = {
  address: RAFFLE_ADDRESS as `0x${string}`,
  abi: raffleAbi,
};

export const raffleAddress = RAFFLE_ADDRESS as `0x${string}`;

