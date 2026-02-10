import { useQuery } from '@tanstack/react-query';
import { type Address } from 'viem';

import { fetchLoans } from '@/app/actions/loans';

export function useLoans(address: Address | undefined) {
  return useQuery({
    queryKey: ['loans', address],
    queryFn: () => fetchLoans(address!),
    enabled: !!address,
  });
}
