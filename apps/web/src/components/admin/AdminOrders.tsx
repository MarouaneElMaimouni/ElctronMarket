import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { OrderStatus } from '@electron-marketplace/types';
import type { OrderData } from '@electron-marketplace/types';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  [OrderStatus.PENDING]: 'warning',
  [OrderStatus.CONFIRMED]: 'info',
  [OrderStatus.PROCESSING]: 'info',
  [OrderStatus.SHIPPED]: 'info',
  [OrderStatus.DELIVERED]: 'success',
  [OrderStatus.CANCELLED]: 'destructive',
  [OrderStatus.REFUNDED]: 'secondary',
};

export function AdminOrders() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data } = await api.get('/admin/orders');
      return data.data;
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Commandes</h1>
      {data?.data?.map((order: OrderData) => (
        <Card key={order.id}>
          <CardHeader className="cursor-pointer" onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-base">{order.orderNumber}</CardTitle>
                  <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
                <Badge variant={statusVariant[order.status]}>{order.status}</Badge>
                <Badge variant={order.paymentStatus === 'SUCCEEDED' ? 'success' : 'warning'}>{order.paymentStatus}</Badge>
              </div>
              <div className="flex items-center gap-3">
                <PriceDisplay amount={order.total} size="sm" />
                {expandedId === order.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>
          </CardHeader>
          {expandedId === order.id && (
            <CardContent>
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-2 text-sm">
                  <div className="h-10 w-10 overflow-hidden rounded bg-muted">
                    <img src={item.product.images[0]?.url ?? ''} alt="" className="h-full w-full object-cover" />
                  </div>
                  <span className="flex-1">{item.title} × {item.quantity}</span>
                  <PriceDisplay amount={item.total} size="sm" />
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
