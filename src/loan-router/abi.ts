export const LOAN_ROUTER_ABI = [
  {
    type: 'function',
    name: 'quote',
    inputs: [
      {
        name: 'loanTerms',
        type: 'tuple',
        internalType: 'struct ILoanRouter.LoanTerms',
        components: [
          { name: 'expiration', type: 'uint64', internalType: 'uint64' },
          { name: 'borrower', type: 'address', internalType: 'address' },
          {
            name: 'currencyToken',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'collateralToken',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'collateralTokenId',
            type: 'uint256',
            internalType: 'uint256',
          },
          { name: 'duration', type: 'uint64', internalType: 'uint64' },
          {
            name: 'repaymentInterval',
            type: 'uint64',
            internalType: 'uint64',
          },
          {
            name: 'interestRateModel',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'gracePeriodRate',
            type: 'uint256',
            internalType: 'uint256',
          },
          {
            name: 'gracePeriodDuration',
            type: 'uint256',
            internalType: 'uint256',
          },
          {
            name: 'feeSpec',
            type: 'tuple',
            internalType: 'struct ILoanRouter.FeeSpec',
            components: [
              {
                name: 'originationFee',
                type: 'uint256',
                internalType: 'uint256',
              },
              { name: 'exitFee', type: 'uint256', internalType: 'uint256' },
            ],
          },
          {
            name: 'trancheSpecs',
            type: 'tuple[]',
            internalType: 'struct ILoanRouter.TrancheSpec[]',
            components: [
              { name: 'lender', type: 'address', internalType: 'address' },
              { name: 'amount', type: 'uint256', internalType: 'uint256' },
              { name: 'rate', type: 'uint256', internalType: 'uint256' },
            ],
          },
          {
            name: 'collateralWrapperContext',
            type: 'bytes',
            internalType: 'bytes',
          },
          { name: 'options', type: 'bytes', internalType: 'bytes' },
        ],
      },
      { name: 'timestamp', type: 'uint64', internalType: 'uint64' },
    ],
    outputs: [
      { name: '', type: 'uint256', internalType: 'uint256' },
      { name: '', type: 'uint256', internalType: 'uint256' },
      { name: '', type: 'uint256', internalType: 'uint256' },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'repay',
    inputs: [
      {
        name: 'loanTerms',
        type: 'tuple',
        internalType: 'struct ILoanRouter.LoanTerms',
        components: [
          { name: 'expiration', type: 'uint64', internalType: 'uint64' },
          { name: 'borrower', type: 'address', internalType: 'address' },
          {
            name: 'currencyToken',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'collateralToken',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'collateralTokenId',
            type: 'uint256',
            internalType: 'uint256',
          },
          { name: 'duration', type: 'uint64', internalType: 'uint64' },
          {
            name: 'repaymentInterval',
            type: 'uint64',
            internalType: 'uint64',
          },
          {
            name: 'interestRateModel',
            type: 'address',
            internalType: 'address',
          },
          {
            name: 'gracePeriodRate',
            type: 'uint256',
            internalType: 'uint256',
          },
          {
            name: 'gracePeriodDuration',
            type: 'uint256',
            internalType: 'uint256',
          },
          {
            name: 'feeSpec',
            type: 'tuple',
            internalType: 'struct ILoanRouter.FeeSpec',
            components: [
              {
                name: 'originationFee',
                type: 'uint256',
                internalType: 'uint256',
              },
              { name: 'exitFee', type: 'uint256', internalType: 'uint256' },
            ],
          },
          {
            name: 'trancheSpecs',
            type: 'tuple[]',
            internalType: 'struct ILoanRouter.TrancheSpec[]',
            components: [
              { name: 'lender', type: 'address', internalType: 'address' },
              { name: 'amount', type: 'uint256', internalType: 'uint256' },
              { name: 'rate', type: 'uint256', internalType: 'uint256' },
            ],
          },
          {
            name: 'collateralWrapperContext',
            type: 'bytes',
            internalType: 'bytes',
          },
          { name: 'options', type: 'bytes', internalType: 'bytes' },
        ],
      },
      { name: 'amount', type: 'uint256', internalType: 'uint256' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
] as const;

export const ERC20_ABI = [
  {
    type: 'function',
    name: 'approve',
    inputs: [
      { name: 'spender', type: 'address', internalType: 'address' },
      { name: 'amount', type: 'uint256', internalType: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'nonpayable',
  },
] as const;
