import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useOrder } from '@/hooks/useOrders';
import { OrderConfirmation } from '@/components/checkout/OrderConfirmation';
import { Spinner } from '@electron-marketplace/ui';

export default function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading } = useOrder(orderId ?? '');

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Commande non trouvée</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Commande confirmée - ElectronMarket</title>
      </Helmet>
      <OrderConfirmation order={order} />
    </>
  );
}
