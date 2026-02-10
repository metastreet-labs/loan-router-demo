import { formatUnits } from 'viem';

import { LoanStatus } from '@/loan-router/types';

export function formatTokenAmount(amount: bigint, decimals: number, symbol: string): string {
  const formatted = formatUnits(amount, decimals);
  const num = parseFloat(formatted);
  return `${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${symbol}`;
}

export function formatStatus(status: LoanStatus): string {
  return LoanStatus[status];
}

export function formatDuration(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  if (days >= 1) return `${days}d`;
  const hours = Math.floor(seconds / 3600);
  return `${hours}h`;
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
