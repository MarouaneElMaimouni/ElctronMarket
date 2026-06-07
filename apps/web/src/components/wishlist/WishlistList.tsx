import { useWishlist } from '@/hooks/useWishlist';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function WishlistList() {
  const { data: wishlists, isLoading } = useWishlist();

  if (isLoading) {
    return (
      <div className="py-8 container-main">
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!wishlists?.length) {
    return <div className="py-8 container-main"><EmptyState icon={<Heart className="h-12 w-12" />} title="Aucune liste" /></div>;
  }

  return (
    <div className="py-8 container-main">
      <h1 className="mb-8 text-2xl font-bold">Mes favoris</h1>
      <div className="grid gap-4 sm:grid-cols-2">
      {wishlists.map((wl) => (
        <Link key={wl.id} to={`/wishlist/${wl.id}`}>
          <Card className="transition-all hover:shadow-md">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{wl.name}</p>
                <p className="text-sm text-muted-foreground">{wl.items.length} article(s)</p>
              </div>
              {wl.isPublic && <span className="text-xs text-muted-foreground">Public</span>}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
    </div>
  );
}
