import { arbitrum, sepolia } from 'viem/chains';

const CHAINS_BY_ID = {
  [arbitrum.id]: arbitrum,
  [sepolia.id]: sepolia,
} as const;

export function getChainById(chainId: number) {
  const chain = CHAINS_BY_ID[chainId as keyof typeof CHAINS_BY_ID];
  if (!chain) throw new Error(`Unsupported chain: ${chainId}`);
  return chain;
}
