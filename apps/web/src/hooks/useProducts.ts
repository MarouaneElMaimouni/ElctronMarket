import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ProductData, ProductFilterParams, PaginatedResponse, CategoryData } from '@electron-marketplace/types';

export function useProducts(params?: ProductFilterParams) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PaginatedResponse<ProductData> }>('/products', { params });
      return data.data;
    },
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ProductData }>(`/products/${slug}`);
      return data.data;
    },
    enabled: !!slug,
  });
}

export function useTrendingProducts() {
  return useQuery({
    queryKey: ['products', 'trending'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ProductData[] }>('/products/trending');
      return data.data;
    },
  });
}

export function useNewArrivals() {
  return useQuery({
    queryKey: ['products', 'new-arrivals'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ProductData[] }>('/products/new-arrivals');
      return data.data;
    },
  });
}

export function useBestOffers() {
  return useQuery({
    queryKey: ['products', 'best-offers'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ProductData[] }>('/products/best-offers');
      return data.data;
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: CategoryData[] }>('/categories');
      return data.data;
    },
  });
}

export function useSponsoredProducts() {
  return useQuery({
    queryKey: ['products', 'sponsored'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ProductData[] }>('/products/sponsored');
      return data.data;
    },
  });
}

export function useProductsByCategory(slug: string, params?: ProductFilterParams) {
  return useQuery({
    queryKey: ['products', 'category', slug, params],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PaginatedResponse<ProductData> }>(
        `/products/category/${slug}`,
        { params }
      );
      return data.data;
    },
    enabled: !!slug,
  });
}

export function useSearchProducts(query: string, params?: ProductFilterParams) {
  return useQuery({
    queryKey: ['products', 'search', query, params],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PaginatedResponse<ProductData> }>('/products/search', {
        params: { q: query, ...params },
      });
      return data.data;
    },
    enabled: query.length > 0,
  });
}
