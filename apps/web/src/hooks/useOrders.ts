import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { OrderData, CreateOrderInput, PaginatedResponse, OrderStats } from '@electron-marketplace/types';

export function useBuyerOrders() {
  return useQuery({
    queryKey: ['orders', 'buyer'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PaginatedResponse<OrderData> }>('/orders/buyer');
      return data.data;
    },
  });
}

export function useSellerOrders() {
  return useQuery({
    queryKey: ['orders', 'seller'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PaginatedResponse<OrderData> }>('/orders/seller');
      return data.data;
    },
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: OrderData }>(`/orders/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      const { data } = await api.post<{ success: boolean; data: OrderData }>('/orders', input);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useOrderStats() {
  return useQuery({
    queryKey: ['orders', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: OrderStats }>('/orders/stats');
      return data.data;
    },
  });
}
