export interface WishlistData {
  id: string;
  name: string;
  isPublic: boolean;
  shareToken: string | null;
  items: WishlistItemData[];
  createdAt: string;
}

export interface WishlistItemData {
  id: string;
  productId: string;
  addedAt: string;
  product: {
    id: string;
    title: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    averageRating: number | null;
    totalReviews: number;
    images: { url: string; isPrimary: boolean }[];
  };
}
