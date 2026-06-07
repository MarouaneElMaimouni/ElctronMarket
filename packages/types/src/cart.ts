export interface CartData {
  id: string;
  items: CartItemData[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  itemCount: number;
  couponCode: string | null;
}

export interface CartItemData {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  savedForLater: boolean;
  product: {
    id: string;
    title: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    images: { url: string; isPrimary: boolean }[];
    sellerId: string;
    sellerName: string;
  };
  variant: {
    id: string;
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
  } | null;
  total: number;
}

export interface AddToCartInput {
  productId: string;
  variantId?: string;
  quantity?: number;
}
