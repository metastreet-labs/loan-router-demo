import { getUnixTime } from 'date-fns';

import { type Loan, LoanStatus } from './types';

const FIXED_POINT_DECIMALS = 18;

export interface Repayment {
  interval: number;
  principal: bigint;
  interest: bigint;
  total: bigint;
  remainingBalance: bigint;
}

export interface PaymentSchedule {
  totalIntervals: number;
  principalPerInterval: bigint;
  repayments: Repayment[];
  totalPrincipal: bigint;
  totalInterest: bigint;
  startTimestamp: number;
}

export function calcPaymentSchedule(loan: Loan): PaymentSchedule {
  const { duration, repaymentInterval, blendedRate, loanState } = loan;

  const loanDurationBN = BigInt(duration);
  const repaymentIntervalBN = BigInt(repaymentInterval);

  let balanceBN: bigint;
  let remainingRepaymentIntervals: number;
  let startTimestamp: number;

  if (loanState.status == LoanStatus.Uninitialized) {
    balanceBN = loan.principal;
    remainingRepaymentIntervals = Number(loanDurationBN / repaymentIntervalBN);
    startTimestamp = getUnixTime(new Date());
  } else {
    balanceBN =
      loanState.scaledBalance /
      10n ** BigInt(FIXED_POINT_DECIMALS - loan.erc20.decimals);
    remainingRepaymentIntervals =
      Math.floor(
        (loanState.maturity - loanState.repaymentDeadline) / repaymentInterval,
      ) + 1;
    startTimestamp =
      loanState.maturity - remainingRepaymentIntervals * repaymentInterval;
  }

  if (remainingRepaymentIntervals == 0) {
    return {
      totalIntervals: 0,
      principalPerInterval: 0n,
      repayments: [],
      totalPrincipal: 0n,
      totalInterest: 0n,
      startTimestamp,
    };
  }

  const principalPaymentPerInterval =
    balanceBN / BigInt(remainingRepaymentIntervals);
  const principalRemainder = balanceBN % BigInt(remainingRepaymentIntervals);

  const repayments: Repayment[] = [];
  let remainingBalance = balanceBN;
  let totalPrincipal = 0n;
  let totalInterest = 0n;

  for (let i = 0; i < remainingRepaymentIntervals; i++) {
    const interestPayment =
      (remainingBalance * blendedRate * repaymentIntervalBN) /
      10n ** BigInt(FIXED_POINT_DECIMALS);

    const isLastInterval = i === remainingRepaymentIntervals - 1;
    const principalPayment = isLastInterval
      ? principalPaymentPerInterval + principalRemainder
      : principalPaymentPerInterval;

    const totalRepayment = principalPayment + interestPayment;

    remainingBalance -= principalPayment;
    totalPrincipal += principalPayment;
    totalInterest += interestPayment;

    repayments.push({
      interval: i + 1,
      principal: principalPayment,
      interest: interestPayment,
      total: totalRepayment,
      remainingBalance,
    });
  }

  return {
    totalIntervals: remainingRepaymentIntervals,
    principalPerInterval: principalPaymentPerInterval,
    repayments,
    totalPrincipal,
    totalInterest,
    startTimestamp,
  };
}
