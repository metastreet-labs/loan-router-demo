'use server';

import { type Address, isAddress } from 'viem';

import { type Loan, LoansResponseSchema } from '@/lib/types';

export async function fetchLoans(address: Address): Promise<Loan[]> {
  if (!isAddress(address)) throw new Error('Invalid address');

  const res = await fetch(
    `https://www.gpuloans.com/api/loans?address=${address}`,
  );
  if (!res.ok) throw new Error('Failed to fetch loans');
  const json = await res.json();
  return LoansResponseSchema.parse(json);
}
