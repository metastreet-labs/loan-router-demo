import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'wagmi';
import { type Chain } from 'viem';
import { arbitrum, sepolia } from 'wagmi/chains';

const chains: [Chain, ...Chain[]] = [arbitrum];
const transports: Record<number, ReturnType<typeof http>> = {
  [arbitrum.id]: http(process.env.NEXT_PUBLIC_RPC_URL_ARBITRUM),
};

if (process.env.NEXT_PUBLIC_RPC_URL_SEPOLIA) {
  chains.push(sepolia);
  transports[sepolia.id] = http(process.env.NEXT_PUBLIC_RPC_URL_SEPOLIA);
}

export const config = getDefaultConfig({
  appName: 'Loan Router Demo',
  projectId: 'YOUR_PROJECT_ID', // https://cloud.walletconnect.com
  chains,
  transports,
  ssr: true,
});
