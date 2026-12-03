import { keepPreviousData, QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ProductQuery, User } from '@shared/types';
import { backend } from '.';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: (n, e) => n < 2 && !((e as { status?: number }).status! >= 400), refetchOnWindowFocus: false } } });

export const useProducts = (q: ProductQuery, enabled = true) =>
  useQuery({ queryKey: ['products', q], queryFn: () => backend.products.list(q), placeholderData: keepPreviousData, enabled });
export const useProduct = (slug: string) => useQuery({ queryKey: ['product', slug], queryFn: () => backend.products.get(slug) });
export const useManyProducts = (slugs: string[]) => {
  const key = [...slugs].sort();
  return useQuery({ queryKey: ['many', key], queryFn: () => backend.products.many(key), placeholderData: keepPreviousData });
};
export const useMe = () => useQuery({ queryKey: ['me'], queryFn: backend.auth.me, staleTime: Infinity });
export const useOrders = (enabled: boolean) => useQuery({ queryKey: ['orders'], queryFn: backend.orders.list, enabled });
export const useOrder = (id: string, key?: string) => useQuery({ queryKey: ['order', id], queryFn: () => backend.orders.get(id, key) });
export const usePayments = () => useQuery({ queryKey: ['payments'], queryFn: backend.payments.config, staleTime: Infinity });

/** Account changes all return the fresh user, so one helper keeps the cache right. */
export function useAccount<I>(fn: (i: I) => Promise<User | void>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: (u) => { qc.setQueryData(['me'], u ?? null); qc.invalidateQueries({ queryKey: ['orders'] }); } });
}
