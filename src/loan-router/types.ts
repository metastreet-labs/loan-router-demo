import { isAddress, isHash, isHex } from 'viem';
import { z } from 'zod';

const zodAddress = z.string().refine((a) => isAddress(a));
const zodHex = z.string().refine((a) => isHex(a));
const zodHash = z.string().refine((a) => isHash(a));
const zodStringToBigInt = z.string().transform(BigInt);

const Erc20Schema = z.object({
  address: zodAddress,
  decimals: z.number(),
  symbol: z.string(),
});

const TrancheSpecSchema = z.object({
  id: z.string(),
  lender: zodAddress,
  amount: zodStringToBigInt,
  rate: zodStringToBigInt,
});

export enum LoanStatus {
  Uninitialized,
  Active,
  Repaid,
  Liquidated,
  CollateralLiquidated,
}

const LoanStateSchema = z.object({
  status: z.nativeEnum(LoanStatus),
  maturity: z.number(),
  repaymentDeadline: z.number(),
  scaledBalance: zodStringToBigInt,
});

const NftsSchema = z.object({
  collection: zodAddress,
  tokenIds: z.array(zodStringToBigInt),
  bundle: z.object({
    collection: zodAddress,
    tokenId: zodStringToBigInt,
    context: zodHex,
  }),
  isOwned: z.boolean(),
  isBundled: z.boolean(),
  metadata: z.record(z.unknown()),
});

export const LoanSchema = z.object({
  id: z.string(),
  chain: z.number(),
  borrower: zodAddress,
  expiration: z.number(),
  numberOfPayments: z.number(),
  repaymentInterval: z.number(),
  interestRateModel: zodAddress,
  gracePeriodDuration: z.number(),
  gracePeriodRate: z.string(),
  exitFee: z.string(),
  originationFee: z.string(),
  erc721: zodAddress,
  startTokenId: zodStringToBigInt,
  endTokenId: zodStringToBigInt,
  erc20: Erc20Schema,
  metadata: z.object({ name: z.string() }),
  duration: z.number(),
  trancheSpecs: z.array(TrancheSpecSchema),
  principal: zodStringToBigInt,
  blendedRate: zodStringToBigInt,
  loanTermsHash: zodHash,
  loanState: LoanStateSchema,
  nfts: NftsSchema,
});

export const LoansResponseSchema = z.array(LoanSchema);

export type Loan = z.infer<typeof LoanSchema>;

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
