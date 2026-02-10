'use client';

import { format, fromUnixTime } from 'date-fns';
import { useState } from 'react';
import {
  useBlock,
  usePublicClient,
  useReadContract,
  useSwitchChain,
} from 'wagmi';

import { calcPaymentSchedule } from '@/lib/calc-payment-schedule';
import { useWeb3 } from '@/components/web3-provider';
import { getChainById } from '@/lib/chains';
import { formatTokenAmount } from '@/lib/format';
import { LOAN_ADDRESSES, loanToAbiTerms } from '@/lib/loan-config';
import { ERC20_ABI, LOAN_ROUTER_ABI } from '@/lib/loan-router-abi';
import { type Loan } from '@/lib/types';

type RepayStep = 'idle' | 'approving' | 'repaying' | 'done';

interface PaymentScheduleProps {
  loan: Loan;
  onBack: () => void;
}

export function PaymentSchedule({ loan, onBack }: PaymentScheduleProps) {
  const schedule = calcPaymentSchedule(loan);
  const { decimals, symbol } = loan.erc20;
  const fmt = (v: bigint) => formatTokenAmount(v, decimals, symbol);

  const { loanRouter } = LOAN_ADDRESSES[loan.chain];
  const loanTerms = loanToAbiTerms(loan);

  const [step, setStep] = useState<RepayStep>('idle');
  const [error, setError] = useState<string | null>(null);

  const {
    data: block,
    isLoading: blockLoading,
    error: blockError,
  } = useBlock({ chainId: loan.chain });

  const {
    data: quoteData,
    isLoading: quoteLoading,
    error: quoteError,
  } = useReadContract({
    address: loanRouter,
    abi: LOAN_ROUTER_ABI,
    functionName: 'quote',
    args: [loanTerms, (block?.timestamp ?? 0n) + 180n],
    chainId: loan.chain,
    query: { enabled: !!block },
  });

  const quote = quoteData
    ? { principal: quoteData[0], interest: quoteData[1], fee: quoteData[2] }
    : null;

  const quoteTotal = quote
    ? quote.principal + quote.interest + quote.fee
    : 0n;

  const { wClient } = useWeb3();
  const publicClient = usePublicClient({ chainId: loan.chain });
  const { switchChainAsync } = useSwitchChain();
  const chainId = wClient?.chain.id;

  const wrongChain = chainId !== loan.chain;

  async function handleRepay() {
    if (wrongChain) {
      try {
        await switchChainAsync({ chainId: loan.chain });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to switch chain',
        );
      }
      return;
    }

    if (!quote || !wClient) return;

    setError(null);

    try {
      // Step 1: Approve loan router to spend the repay amount
      setStep('approving');
      const approveHash = await wClient.writeContract({
        address: loan.erc20.address,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [loanRouter, quoteTotal],
        chain: getChainById(loan.chain),
      });
      await publicClient!.waitForTransactionReceipt({ hash: approveHash });

      // Step 2: Call repay on loan router
      setStep('repaying');
      const repayHash = await wClient.writeContract({
        address: loanRouter,
        abi: LOAN_ROUTER_ABI,
        functionName: 'repay',
        args: [loanTerms, quoteTotal],
        chain: getChainById(loan.chain),
      });
      await publicClient!.waitForTransactionReceipt({ hash: repayHash });

      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
      setStep('idle');
    }
  }

  const buttonLabel: Record<RepayStep, string> = {
    idle: 'Repay',
    approving: 'Approving...',
    repaying: 'Repaying...',
    done: 'Repaid',
  };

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

      {/* Repay section */}
      <div className="mb-8 rounded-lg border p-4">
        <h3 className="mb-3 text-sm font-semibold">Repay</h3>
        <div className="mb-4 flex gap-6 text-sm text-zinc-500">
          {(blockLoading || quoteLoading) && <span>Loading quote...</span>}
          {blockError && (
            <span className="text-red-500">
              Block error: {blockError.message}
            </span>
          )}
          {quoteError && (
            <span className="text-red-500">
              Quote error: {quoteError.message}
            </span>
          )}
          {quote && (
            <>
              <span>
                Principal:{' '}
                <span className="font-mono text-zinc-900 dark:text-zinc-100">
                  {fmt(quote.principal)}
                </span>
              </span>
              <span>
                Interest:{' '}
                <span className="font-mono text-zinc-900 dark:text-zinc-100">
                  {fmt(quote.interest)}
                </span>
              </span>
              <span>
                Fee:{' '}
                <span className="font-mono text-zinc-900 dark:text-zinc-100">
                  {fmt(quote.fee)}
                </span>
              </span>
            </>
          )}
        </div>
        {error && (
          <p className="mb-3 text-sm text-red-500">{error}</p>
        )}
        <button
          disabled={
            (!wrongChain && (!quote || quoteTotal === 0n)) ||
            step === 'approving' ||
            step === 'repaying' ||
            step === 'done'
          }
          onClick={handleRepay}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {wrongChain
            ? `Switch to ${getChainById(loan.chain).name}`
            : buttonLabel[step]}
        </button>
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
