import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { storage } from '@electron-marketplace/utils';

interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.get('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = storage.get('refreshToken');

      if (!refreshToken) {
        storage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post('/api/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = data.data;

        storage.set('accessToken', accessToken);
        storage.set('refreshToken', newRefreshToken);

        processQueue(null, accessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        storage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const apiEndpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    verifyEmail: '/auth/verify-email',
    me: '/auth/me',
  },
  products: {
    list: '/products',
    detail: (slug: string) => `/products/${slug}`,
    search: '/products/search',
    trending: '/products/trending',
    newArrivals: '/products/new-arrivals',
    bestOffers: '/products/best-offers',
    sponsored: '/products/sponsored',
    byCategory: (slug: string) => `/products/category/${slug}`,
    variants: (id: string) => `/products/${id}/variants`,
  },
  categories: {
    list: '/categories',
    detail: (slug: string) => `/categories/${slug}`,
  },
  cart: {
    get: '/cart',
    add: '/cart/items',
    update: (id: string) => `/cart/items/${id}`,
    remove: (id: string) => `/cart/items/${id}`,
    toggleSave: (id: string) => `/cart/items/${id}/save`,
    applyCoupon: '/cart/coupon',
    removeCoupon: '/cart/coupon',
    clear: '/cart',
  },
  orders: {
    list: '/orders',
    create: '/orders',
    detail: (id: string) => `/orders/${id}`,
    buyerOrders: '/orders/buyer',
    sellerOrders: '/orders/seller',
    updateStatus: (id: string) => `/orders/${id}/status`,
    tracking: (id: string) => `/orders/${id}/tracking`,
  },
  wishlist: {
    list: '/wishlist',
    detail: (id: string) => `/wishlist/${id}`,
    add: '/wishlist/items',
    remove: (id: string) => `/wishlist/items/${id}`,
    moveToCart: (id: string) => `/wishlist/items/${id}/to-cart`,
  },
  reviews: {
    list: (productId: string) => `/reviews/product/${productId}`,
    create: '/reviews',
    stats: (productId: string) => `/reviews/product/${productId}/stats`,
    vote: (id: string) => `/reviews/${id}/vote`,
    sellerResponse: (id: string) => `/reviews/${id}/respond`,
  },
  messages: {
    conversations: '/messages/conversations',
    messages: (convId: string) => `/messages/conversations/${convId}`,
    send: '/messages/send',
    markRead: (convId: string) => `/messages/conversations/${convId}/read`,
  },
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: '/notifications/read-all',
  },
  addresses: {
    list: '/addresses',
    create: '/addresses',
    update: (id: string) => `/addresses/${id}`,
    delete: (id: string) => `/addresses/${id}`,
  },
  admin: {
    stats: '/admin/stats',
    users: '/admin/users',
    products: '/admin/products',
    orders: '/admin/orders',
    categories: '/admin/categories',
    coupons: '/admin/coupons',
    banners: '/admin/banners',
    disputes: '/admin/disputes',
    logs: '/admin/logs',
    financialReports: '/admin/financial-reports',
  },
  seller: {
    products: '/seller/products',
    orders: '/seller/orders',
    analytics: '/seller/analytics',
    reviews: '/seller/reviews',
    verification: '/seller/verification',
    referral: '/seller/referral',
  },
  upload: '/upload',
} as const;
