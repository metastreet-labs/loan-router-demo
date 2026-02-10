import { type Address } from 'viem';
import { arbitrum, sepolia } from 'viem/chains';

import { type Loan } from './types';

interface LoanAddressesEntry {
  sUSDai: Address;
  depositTimelock: Address;
  loanRouter: Address;
  bundleCW: Address;
}

export const LOAN_ADDRESSES: Record<number, LoanAddressesEntry> = {
  [sepolia.id]: {
    sUSDai: '0x1897bc1717d4ad5abcfa2ee47edb3265e9f4fd7c',
    depositTimelock: '0x43E595A3654F12C8037b9C83F6112f947A11485C',
    loanRouter: '0x399089e1D8a1a30E6A497f5885147A807B998183',
    bundleCW: '0x1AF7C21bB3abE1Adc33b941D1Aee2a83848C8DEE',
  },
  [arbitrum.id]: {
    sUSDai: '0x0b2b2b2076d95dda7817e785989fe353fe955ef9',
    depositTimelock: '0x0D710CC05f34d2eaD9fbA3c78d53d76a0623c9F8',
    loanRouter: '0x0C2ED170F2bB1DF1a44292Ad621B577b3C9597D1',
    bundleCW: '0x80E3146FB2328fE1b79f92F5a3a6bF35515AEe37',
  },
};

export function loanToAbiTerms(loan: Loan) {
  return {
    expiration: BigInt(loan.expiration),
    borrower: loan.borrower,
    currencyToken: loan.erc20.address,
    collateralToken: loan.nfts.bundle.collection,
    collateralTokenId: loan.nfts.bundle.tokenId,
    duration: BigInt(loan.duration),
    repaymentInterval: BigInt(loan.repaymentInterval),
    interestRateModel: loan.interestRateModel,
    gracePeriodRate: BigInt(loan.gracePeriodRate),
    gracePeriodDuration: BigInt(loan.gracePeriodDuration),
    feeSpec: {
      originationFee: BigInt(loan.originationFee),
      exitFee: BigInt(loan.exitFee),
    },
    trancheSpecs: loan.trancheSpecs.map((tranche) => ({
      lender: tranche.lender,
      amount: BigInt(tranche.amount),
      rate: BigInt(tranche.rate),
    })),
    collateralWrapperContext: loan.nfts.bundle.context,
    options: '0x' as const,
  } as const;
}
