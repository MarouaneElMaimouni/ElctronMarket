import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Card, CardContent } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { useWishlist, useRemoveFromWishlist, useMoveToCart } from '@/hooks/useWishlist';
import { Skeleton } from '@electron-marketplace/ui';

export function WishlistPage() {
  const { data: wishlists, isLoading } = useWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const moveToCart = useMoveToCart();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-60 rounded-xl" />)}
      </div>
    );
  }

  const allItems = wishlists?.flatMap((w) => w.items) ?? [];

  if (!allItems.length) {
    return (
      <EmptyState
        icon={<Heart className="h-12 w-12" />}
        title="Liste de souhaits vide"
        description="Ajoutez des produits à vos favoris."
        action={
          <Button asChild>
            <Link to="/shop">Découvrir nos produits</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mes favoris</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allItems.map((item) => (
          <Card key={item.id} className="group overflow-hidden">
            <Link to={`/product/${item.product.slug}`}>
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={item.product.images.find((img) => img.isPrimary)?.url ?? item.product.images[0]?.url ?? '/placeholder.png'}
                  alt={item.product.title}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
            </Link>
            <CardContent className="p-4 space-y-2">
              <Link to={`/product/${item.product.slug}`}>
                <h3 className="font-medium line-clamp-1 hover:text-primary">{item.product.title}</h3>
              </Link>
              <PriceDisplay amount={item.product.price} compareAt={item.product.compareAtPrice ?? undefined} size="sm" />
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="flex-1" onClick={() => moveToCart.mutate(item.id)}>
                  <ShoppingCart className="mr-1 h-4 w-4" /> Au panier
                </Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => removeFromWishlist.mutate(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
