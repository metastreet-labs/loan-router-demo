'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';

import { useLoans } from '@/hooks/use-loans';
import { type Loan } from '@/lib/types';
import { LoansTable } from '@/components/loans-table';
import { PaymentSchedule } from '@/components/payment-schedule';

export default function Home() {
  const { address, isConnected } = useAccount();
  const { data: loans, isLoading, error } = useLoans(address);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  if (!isConnected) {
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
