import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';
import { SponsorBadge } from './SponsorBadge';
import { useCart } from '@/hooks/useCart';
import { useAddToWishlist } from '@/hooks/useWishlist';
import type { ProductData } from '@electron-marketplace/types';
import { ProductStatus } from '@electron-marketplace/types';

interface ProductCardProps {
  product: ProductData;
  variant?: 'default' | 'compact';
}

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const addToWishlist = useAddToWishlist();

  const primaryImage = product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url ?? '/placeholder.png';
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100) : 0;
  const isOutOfStock = product.status === ProductStatus.OUT_OF_STOCK || product.stock === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock) {
      addItem({ productId: product.id, quantity: 1 });
    }
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToWishlist.mutate(product.id);
  };

  return (
    <Link to={`/product/${product.slug}`}>
      <Card className={cn(
        'card-hover group relative overflow-hidden rounded-xl border',
        variant === 'compact' ? 'h-full' : ''
      )}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={primaryImage}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {product.isSponsored && (
            <div className="absolute left-2 top-2">
              <SponsorBadge />
            </div>
          )}
          {hasDiscount && (
            <Badge variant="destructive" className="absolute right-2 top-2 shadow-lg">
              -{discountPercent}%
            </Badge>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
              <Badge variant="secondary" className="text-sm">{t('product.outOfStock')}</Badge>
            </div>
          )}
          <div className="absolute right-2 top-12 flex translate-x-2 flex-col gap-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
            <Button variant="secondary" size="icon" className="h-8 w-8 shadow-md" onClick={handleAddToWishlist}>
              <Heart className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="icon" className="h-8 w-8 shadow-md" asChild>
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardContent className="p-3">
          <p className="text-xs text-muted-foreground truncate">{product.brand}</p>
          <h3 className="line-clamp-2 text-sm font-medium leading-tight">{product.title}</h3>
          <div className="mt-1 flex items-center gap-1">
            <RatingStars rating={product.averageRating ?? 0} size="sm" />
            <span className="text-xs text-muted-foreground">({product.totalReviews})</span>
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between p-3 pt-0">
          <div>
            <PriceDisplay amount={product.price} compareAt={product.compareAtPrice ?? undefined} size="sm" />
          </div>
          <Button size="sm" disabled={isOutOfStock} onClick={handleAddToCart} className="shadow-md transition-shadow hover:shadow-lg">
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
