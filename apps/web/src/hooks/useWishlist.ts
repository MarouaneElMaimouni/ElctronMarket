import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { WishlistData, WishlistItemData } from '@electron-marketplace/types';

export function useWishlist() {
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: WishlistData[] }>('/wishlist');
      return data.data;
    },
  });
}

export function useWishlistDetail(id: string) {
  return useQuery({
    queryKey: ['wishlist', id],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: WishlistData }>(`/wishlist/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useAddToWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      const { data } = await api.post<{ success: boolean; data: WishlistItemData }>('/wishlist/items', { productId });
      return data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await api.delete(`/wishlist/items/${itemId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });
}

export function useMoveToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      const { data } = await api.post<{ success: boolean; data: unknown }>(`/wishlist/items/${itemId}/to-cart`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
