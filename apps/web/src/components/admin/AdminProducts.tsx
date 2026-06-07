import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { ProductStatus } from '@electron-marketplace/types';
import type { ProductData } from '@electron-marketplace/types';
import toast from 'react-hot-toast';

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  [ProductStatus.ACTIVE]: 'success',
  [ProductStatus.DRAFT]: 'secondary',
  [ProductStatus.PENDING_REVIEW]: 'warning',
  [ProductStatus.OUT_OF_STOCK]: 'destructive',
  [ProductStatus.ARCHIVED]: 'secondary',
};

export function AdminProducts() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data } = await api.get('/admin/products');
      return data.data;
    },
  });

  const moderateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ProductStatus }) => {
      await api.patch(`/admin/products/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Statut mis à jour');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Produits</h1>
      <div className="space-y-3">
        {data?.data?.map((product: ProductData) => (
          <Card key={product.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-muted">
                <img src={product.images[0]?.url ?? '/placeholder.png'} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{product.title}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{product.seller.firstName} {product.seller.lastName}</span>
                  <PriceDisplay amount={product.price} size="sm" />
                  <span>Stock: {product.stock}</span>
                </div>
              </div>
              <Badge variant={statusVariant[product.status]}>{product.status}</Badge>
              <div className="flex gap-1">
                {product.status === ProductStatus.PENDING_REVIEW && (
                  <>
                    <Button size="sm" onClick={() => moderateMutation.mutate({ id: product.id, status: ProductStatus.ACTIVE })}>
                      Approuver
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => moderateMutation.mutate({ id: product.id, status: ProductStatus.ARCHIVED })}>
                      Rejeter
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
