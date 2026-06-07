import { useWishlistDetail } from '@/hooks/useWishlist';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { ShareWishlist } from './ShareWishlist';
import { PriceAlertForm } from './PriceAlertForm';
import { useRemoveFromWishlist } from '@/hooks/useWishlist';

export function WishlistDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: wishlist, isLoading } = useWishlistDetail(id ?? '');
  const removeFromWishlist = useRemoveFromWishlist();

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}</div>;
  }

  if (!wishlist) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/wishlist">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{wishlist.name}</h1>
            <p className="text-sm text-muted-foreground">{wishlist.items.length} article(s)</p>
          </div>
        </div>
        <ShareWishlist shareToken={wishlist.shareToken} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wishlist.items.map((item) => (
          <Card key={item.id}>
            <Link to={`/product/${item.product.slug}`}>
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={item.product.images.find((img) => img.isPrimary)?.url ?? item.product.images[0]?.url ?? '/placeholder.png'}
                  alt={item.product.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </Link>
            <CardContent className="space-y-2 p-4">
              <Link to={`/product/${item.product.slug}`} className="font-medium line-clamp-1 hover:text-primary">
                {item.product.title}
              </Link>
              <PriceDisplay amount={item.product.price} compareAt={item.product.compareAtPrice ?? undefined} size="sm" />
              <PriceAlertForm productId={item.product.id} currentPrice={item.product.price} />
              <Button variant="ghost" size="sm" className="w-full text-destructive" onClick={() => removeFromWishlist.mutate(item.id)}>
                <Trash2 className="mr-1 h-4 w-4" /> Retirer
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
