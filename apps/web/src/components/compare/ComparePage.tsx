import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { X, ShoppingCart } from 'lucide-react';
import { api } from '@/lib/api';
import type { ProductData } from '@electron-marketplace/types';

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const productIds = searchParams.get('products')?.split(',').filter(Boolean) ?? [];

  const { data: products, isLoading } = useQuery({
    queryKey: ['compare', productIds],
    queryFn: async () => {
      const { data } = await api.get('/products/compare', { params: { ids: productIds.join(',') } });
      return data.data as ProductData[];
    },
    enabled: productIds.length > 0,
  });

  const removeProduct = (id: string) => {
    const newIds = productIds.filter((pid) => pid !== id);
    const params = new URLSearchParams();
    if (newIds.length > 0) params.set('products', newIds.join(','));
    setSearchParams(params);
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-96 rounded-xl" />)}
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <p className="text-lg">Sélectionnez des produits à comparer</p>
      </div>
    );
  }

  const specs = [...new Set(products.flatMap((p) => p.specification?.flatMap((s) => Object.keys(s)) ?? []))];

  return (
    <div className="py-8">
      <h1 className="mb-8 text-2xl font-bold">Comparer ({products.length} produit{products.length > 1 ? 's' : ''})</h1>

      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${products.length}, 1fr)` }}>
        {products.map((product) => (
          <Card key={product.id} className="relative">
            <Button variant="ghost" size="icon" className="absolute right-2 top-2 z-10" onClick={() => removeProduct(product.id)}>
              <X className="h-4 w-4" />
            </Button>
            <CardContent className="space-y-4 p-4">
              <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                <img src={product.images[0]?.url ?? '/placeholder.png'} alt={product.title} className="h-full w-full object-cover" />
              </div>
              <div>
                <p className="font-medium line-clamp-2">{product.title}</p>
                {product.brand && <p className="text-sm text-muted-foreground">{product.brand}</p>}
              </div>
              <PriceDisplay amount={product.price} compareAt={product.compareAtPrice ?? undefined} size="lg" />
              <RatingStars rating={product.averageRating ?? 0} />
              <p className="text-sm text-muted-foreground">{product.totalReviews} avis</p>
              <Badge variant={product.stock > 0 ? 'success' : 'destructive'}>
                {product.stock > 0 ? 'En stock' : 'Rupture'}
              </Badge>
              <Button className="w-full" size="sm">
                <ShoppingCart className="mr-1 h-4 w-4" /> Ajouter
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {specs.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <tbody>
              {specs.map((key) => (
                <tr key={key} className="border-b last:border-b-0">
                  <td className="bg-muted/50 px-4 py-3 font-medium capitalize w-40">{key}</td>
                  {products.map((product) => {
                    const value = product.specification?.find((s) => key in s)?.[key] ?? '-';
                    return <td key={product.id} className="px-4 py-3">{value}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
