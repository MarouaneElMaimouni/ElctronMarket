import { useTranslation } from 'react-i18next';
import { Package, ShoppingCart, Heart, DollarSign } from 'lucide-react';
import { useBuyerOrders } from '@/hooks/useOrders';
import { useWishlist } from '@/hooks/useWishlist';
import { Skeleton } from '@electron-marketplace/ui';

export function DashboardOverview() {
  const { t } = useTranslation();
  const { data: orders, isLoading: ordersLoading } = useBuyerOrders();
  const { data: wishlist } = useWishlist();

  const stats = [
    { title: 'Commandes totales', value: orders?.meta?.total ?? 0, icon: ShoppingCart, border: 'border-left-primary' },
    { title: 'En cours', value: orders?.data?.filter((o) => o.status === 'PENDING' || o.status === 'PROCESSING').length ?? 0, icon: Package, border: 'border-left-info' },
    { title: 'Favoris', value: wishlist?.reduce((sum, w) => sum + w.items.length, 0) ?? 0, icon: Heart, border: 'border-left-warning' },
    { title: 'Dépenses totales', value: orders?.data?.reduce((sum, o) => sum + o.total, 0) ?? 0, icon: DollarSign, border: 'border-left-success', isCurrency: true },
  ];

  return (
    <div className="space-y-6">
      <h1 className="sb-page-heading text-card-foreground text-3xl font-normal">{t('nav.dashboard')}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, border, isCurrency }) => (
          <div key={title} className={`sb-card ${border} py-2 px-5`}>
            <div className="flex items-center gap-4">
              <div className="rounded-full p-3 bg-muted">
                <Icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-bold text-uppercase tracking-wider text-muted-foreground">{title}</p>
                <p className="h5 mb-0 font-bold text-card-foreground">{isCurrency ? `${value.toFixed(2)} €` : value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sb-card">
        <div className="sb-card-header">
          <h6>Dernières commandes</h6>
        </div>
        <div className="sb-card-body">
          {ordersLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : orders?.data?.length ? (
            <div className="divide-y">
              {orders.data.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{order.items.length} article(s)</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{order.total.toFixed(2)} €</p>
                    <p className="text-xs text-muted-foreground capitalize">{order.status.toLowerCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucune commande pour le moment.</p>
          )}
        </div>
      </div>
    </div>
  );
}
