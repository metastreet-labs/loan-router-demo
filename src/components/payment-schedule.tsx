'use client';

import { format, fromUnixTime } from 'date-fns';

import { type Loan } from '@/lib/types';
import { calcPaymentSchedule } from '@/lib/calc-payment-schedule';
import { formatTokenAmount } from '@/lib/format';

interface PaymentScheduleProps {
  loan: Loan;
  onBack: () => void;
}

export function PaymentSchedule({ loan, onBack }: PaymentScheduleProps) {
  const schedule = calcPaymentSchedule(loan);
  const { decimals, symbol } = loan.erc20;
  const fmt = (v: bigint) => formatTokenAmount(v, decimals, symbol);

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-4 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        &larr; Back to loans
      </button>

      <h2 className="mb-1 text-lg font-semibold">{loan.metadata.name}</h2>
      <div className="mb-6 flex gap-6 text-sm text-zinc-500">
        <span>
          Total Principal:{' '}
          <span className="font-mono text-zinc-900 dark:text-zinc-100">
            {fmt(schedule.totalPrincipal)}
          </span>
        </span>
        <span>
          Total Interest:{' '}
          <span className="font-mono text-zinc-900 dark:text-zinc-100">
            {fmt(schedule.totalInterest)}
          </span>
        </span>
        <span>
          Payments:{' '}
          <span className="text-zinc-900 dark:text-zinc-100">
            {schedule.totalIntervals}
          </span>
        </span>
      </div>

      {schedule.repayments.length === 0 ? (
        <p className="text-sm text-zinc-500">No repayments scheduled.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs text-zinc-500">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Principal</th>
                <th className="px-4 py-3 font-medium">Interest</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {schedule.repayments.map((r) => {
                const paymentDate = fromUnixTime(
                  schedule.startTimestamp + r.interval * loan.repaymentInterval,
                );
                return (
                  <tr key={r.interval} className="border-b">
                    <td className="px-4 py-3">{r.interval}</td>
                    <td className="px-4 py-3">
                      {format(paymentDate, 'MMM d, yyyy')}
                    </td>
                    <td className="px-4 py-3 font-mono">{fmt(r.principal)}</td>
                    <td className="px-4 py-3 font-mono">{fmt(r.interest)}</td>
                    <td className="px-4 py-3 font-mono font-medium">
                      {fmt(r.total)}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-500">
                      {fmt(r.remainingBalance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
