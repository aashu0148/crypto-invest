export const SUPPORTED_CHAINS = {
  MAINNET: 1,
  SEPOLIA: 11155111,
} as const;

export const CHAIN_NAMES: Record<number, string> = {
  [SUPPORTED_CHAINS.MAINNET]: "Ethereum Mainnet",
  [SUPPORTED_CHAINS.SEPOLIA]: "Sepolia Testnet",
};
