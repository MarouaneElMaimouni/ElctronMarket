import { OrderStatus, PaymentStatus, ShippingMethod } from './common';

export interface OrderData {
  id: string;
  orderNumber: string;
  buyerId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  currency: string;
  shippingMethod: ShippingMethod;
  trackingNumber: string | null;
  trackingUrl: string | null;
  carrier: string | null;
  invoiceUrl: string | null;
  items: OrderItemData[];
  shippingAddress: AddressSnapshot | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemData {
  id: string;
  productId: string;
  variantId: string | null;
  sellerId: string;
  title: string;
  sku: string;
  price: number;
  quantity: number;
  total: number;
  status: OrderStatus;
  product: {
    id: string;
    slug: string;
    images: { url: string; isPrimary: boolean }[];
  };
}

export interface AddressSnapshot {
  firstName: string;
  lastName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  phone: string;
}

export interface CreateOrderInput {
  shippingAddressId: string;
  shippingMethod: ShippingMethod;
  couponCode?: string;
  paymentMethodId: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
}
