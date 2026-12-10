import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import type { CreateDemoOrderPayload, OrderActionPayload } from '@/mocks/demoStore';
import {
  financeSummaryDtoSchema,
  orderDtoSchema,
  type FinanceSummaryDto,
  type OrderDto,
} from '@/types/orders';

const ordersListResponseSchema = z.object({
  items: z.array(orderDtoSchema),
  total: z.number().int().nonnegative(),
});

export interface OrdersListResponse {
  items: OrderDto[];
  total: number;
}

export async function fetchOrders(
  perspective: 'achat' | 'vente' | 'all',
  signal?: AbortSignal,
): Promise<OrdersListResponse> {
  return apiRequest({
    path: '/orders',
    query: { perspective: perspective === 'all' ? undefined : perspective },
    schema: ordersListResponseSchema,
    signal,
  });
}

export async function fetchOrderDetail(
  orderId: string,
  signal?: AbortSignal,
): Promise<OrderDto> {
  return apiRequest({
    path: `/orders/${encodeURIComponent(orderId)}`,
    schema: orderDtoSchema,
    signal,
  });
}

export async function createOrder(payload: CreateDemoOrderPayload): Promise<OrderDto> {
  return apiRequest({
    path: '/orders',
    method: 'POST',
    body: payload,
    schema: orderDtoSchema,
  });
}

export async function triggerOrderAction(
  orderId: string,
  payload: OrderActionPayload,
): Promise<OrderDto> {
  return apiRequest({
    path: `/orders/${encodeURIComponent(orderId)}/action`,
    method: 'POST',
    body: payload,
    schema: orderDtoSchema,
  });
}

export async function fetchFinanceSummary(
  signal?: AbortSignal,
): Promise<FinanceSummaryDto> {
  return apiRequest({
    path: '/finances',
    schema: financeSummaryDtoSchema,
    signal,
  });
}
