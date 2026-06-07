import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { Package, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { useBuyerOrders } from '@/hooks/useOrders';
import { cn } from '@/lib/utils';
import type { OrderData } from '@electron-marketplace/types';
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

export function BuyerOrders() {
  const { t } = useTranslation();
  const { data, isLoading } = useBuyerOrders();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
      </div>
    );
  }

  if (!data?.data?.length) {
    return (
      <EmptyState
        icon={<Package className="h-12 w-12" />}
        title="Aucune commande"
        description="Vous n'avez pas encore passé de commande."
      />
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('nav.myOrders')}</h1>
      {data.data.map((order) => (
        <Card key={order.id}>
          <CardHeader className="cursor-pointer" onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-base">{order.orderNumber}</CardTitle>
                  <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
                <Badge variant={statusVariant[order.status]}>{statusLabels[order.status]}</Badge>
              </div>
              <div className="flex items-center gap-3">
                <PriceDisplay amount={order.total} size="sm" />
                {expandedId === order.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>
          </CardHeader>
          {expandedId === order.id && (
            <CardContent className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="h-16 w-16 overflow-hidden rounded bg-muted">
                    <img src={item.product.images[0]?.url} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {item.price.toFixed(2)} €</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{item.total.toFixed(2)} €</p>
                    <Badge variant="secondary" className="text-[10px]">{statusLabels[item.status] || item.status}</Badge>
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                {order.trackingUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
                      <Eye className="mr-1 h-3 w-3" /> Suivre
                    </a>
                  </Button>
                )}
                {order.invoiceUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={order.invoiceUrl} target="_blank" rel="noopener noreferrer">Facture</a>
                  </Button>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
