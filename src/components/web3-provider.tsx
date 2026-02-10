'use client';

import { createContext, useContext } from 'react';
import {
  type Account,
  type Address,
  type Chain,
  type WalletClient,
} from 'viem';
import { type Transport, useWalletClient } from 'wagmi';

type Web3ContextType = {
  wClient: WalletClient<Transport, Chain, Account> | undefined;
  walletAddress: Address | undefined;
};

const Web3Context = createContext<Web3ContextType | null>(null);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const { data: wClient } = useWalletClient();
  const walletAddress = wClient?.account.address;

  return (
    <Web3Context.Provider value={{ wClient, walletAddress }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}
