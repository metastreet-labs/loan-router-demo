'use client';

import { type Loan, LoanStatus } from '@/lib/types';
import { getChainById } from '@/lib/chains';
import { formatTokenAmount, formatStatus, formatDuration } from '@/lib/format';

const STATUS_COLORS: Record<LoanStatus, string> = {
  [LoanStatus.Uninitialized]: 'bg-gray-100 text-gray-700',
  [LoanStatus.Active]: 'bg-green-100 text-green-700',
  [LoanStatus.Repaid]: 'bg-blue-100 text-blue-700',
  [LoanStatus.Liquidated]: 'bg-red-100 text-red-700',
  [LoanStatus.CollateralLiquidated]: 'bg-red-100 text-red-700',
};

interface LoansTableProps {
  loans: Loan[];
  selectedLoanId: string | null;
  onSelectLoan: (loan: Loan) => void;
}

export function LoansTable({
  loans,
  selectedLoanId,
  onSelectLoan,
}: LoansTableProps) {
  if (loans.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-zinc-500">
        No loans found for this wallet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-xs text-zinc-500">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Principal</th>
            <th className="px-4 py-3 font-medium">Duration</th>
            <th className="px-4 py-3 font-medium">Payments</th>
            <th className="px-4 py-3 font-medium">Chain</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr
              key={loan.id}
              onClick={() => onSelectLoan(loan)}
              className={`cursor-pointer border-b transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900 ${
                selectedLoanId === loan.id ? 'bg-zinc-100 dark:bg-zinc-800' : ''
              }`}
            >
              <td className="px-4 py-3 font-medium">{loan.metadata.name}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[loan.loanState.status]}`}
                >
                  {formatStatus(loan.loanState.status)}
                </span>
              </td>
              <td className="px-4 py-3 font-mono">
                {formatTokenAmount(
                  loan.principal,
                  loan.erc20.decimals,
                  loan.erc20.symbol,
                )}
              </td>
              <td className="px-4 py-3">{formatDuration(loan.duration)}</td>
              <td className="px-4 py-3">{loan.numberOfPayments}</td>
              <td className="px-4 py-3">
                {getChainById(loan.chain).name}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
