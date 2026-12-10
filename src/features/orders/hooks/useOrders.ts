import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createOrder,
  fetchFinanceSummary,
  fetchOrderDetail,
  fetchOrders,
  triggerOrderAction,
} from '@/features/orders/api/ordersApi';
import type { CreateDemoOrderPayload, OrderActionPayload } from '@/mocks/demoStore';

export function useOrdersList(perspective: 'achat' | 'vente' | 'all') {
  return useQuery({
    queryKey: ['orders', 'list', perspective],
    queryFn: ({ signal }) => fetchOrders(perspective, signal),
  });
}

export function useOrderDetail(orderId: string | undefined) {
  return useQuery({
    queryKey: ['orders', 'detail', orderId],
    queryFn: ({ signal }) => fetchOrderDetail(orderId ?? '', signal),
    enabled: Boolean(orderId),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDemoOrderPayload) => createOrder(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['marketplace'] });
      void queryClient.invalidateQueries({ queryKey: ['seller', 'listings'] });
      void queryClient.invalidateQueries({ queryKey: ['finances'] });
    },
  });
}

export function useOrderAction(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OrderActionPayload) => triggerOrderAction(orderId, payload),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(['orders', 'detail', orderId], updatedOrder);
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['finances'] });
      void queryClient.invalidateQueries({ queryKey: ['marketplace'] });
      void queryClient.invalidateQueries({ queryKey: ['seller', 'listings'] });
    },
  });
}

export function useFinanceSummary() {
  return useQuery({
    queryKey: ['finances', 'summary'],
    queryFn: ({ signal }) => fetchFinanceSummary(signal),
  });
}
