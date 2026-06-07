import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { useSellerOrders } from '@/hooks/useOrders';
import { OrderStatus } from '@electron-marketplace/types';

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  [OrderStatus.PENDING]: 'warning',
  [OrderStatus.CONFIRMED]: 'info',
  [OrderStatus.PROCESSING]: 'info',
  [OrderStatus.SHIPPED]: 'info',
  [OrderStatus.DELIVERED]: 'success',
  [OrderStatus.CANCELLED]: 'destructive',
  [OrderStatus.REFUNDED]: 'secondary',
};

const statusLabels: Record<string, string> = {
  [OrderStatus.PENDING]: 'En attente',
  [OrderStatus.CONFIRMED]: 'Confirmée',
  [OrderStatus.PROCESSING]: 'En préparation',
  [OrderStatus.SHIPPED]: 'Expédiée',
  [OrderStatus.DELIVERED]: 'Livrée',
  [OrderStatus.CANCELLED]: 'Annulée',
  [OrderStatus.REFUNDED]: 'Remboursée',
};

export function SellerOrders() {
  const { data, isLoading } = useSellerOrders();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
      </div>
    );
  }

  if (!data?.data?.length) {
    return <EmptyState icon={<Package />} title="Aucune commande" description="Vous n'avez pas encore reçu de commande." />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Commandes reçues</h1>
      {data.data.map((order) => (
        <Card key={order.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">{order.orderNumber}</CardTitle>
                <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={statusVariant[order.status]}>{statusLabels[order.status]}</Badge>
                <PriceDisplay amount={order.total} size="sm" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded bg-muted">
                      <img src={item.product.images[0]?.url ?? ''} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p>{item.title}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p>{item.total.toFixed(2)} €</p>
                    <Badge variant="secondary" className="text-[10px]">{statusLabels[item.status] || item.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function Package() {
  return null;
}
