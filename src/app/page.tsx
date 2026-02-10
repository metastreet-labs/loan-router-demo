'use client';

import { useState } from 'react';

import { useLoans } from '@/hooks/use-loans';
import { type Loan } from '@/lib/types';
import { LoansTable } from '@/components/loans-table';
import { PaymentSchedule } from '@/components/payment-schedule';
import { useWeb3 } from '@/components/web3-provider';

export default function Home() {
  const { walletAddress } = useWeb3();
  const { data: loans, isLoading, error } = useLoans(walletAddress);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  if (!walletAddress) {
    return (
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center">
        <p className="text-zinc-500">Connect your wallet to view loans.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      {isLoading && <p className="text-sm text-zinc-500">Loading loans...</p>}

      {error && (
        <p className="text-sm text-red-500">
          Failed to fetch loans: {error.message}
        </p>
      )}

      {loans && !selectedLoan && (
        <LoansTable
          loans={loans}
          selectedLoanId={null}
          onSelectLoan={setSelectedLoan}
        />
      )}

      {selectedLoan && (
        <PaymentSchedule
          loan={selectedLoan}
          onBack={() => setSelectedLoan(null)}
        />
      )}
    </main>
  );
}
