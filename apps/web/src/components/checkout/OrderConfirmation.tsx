import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import type { OrderData } from '@electron-marketplace/types';

interface OrderConfirmationProps {
  order: OrderData;
}

export function OrderConfirmation({ order }: OrderConfirmationProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-2xl py-12 text-center">
      <div className="mb-6">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
      </div>
      <h1 className="mb-2 text-3xl font-bold">Commande confirmée !</h1>
      <p className="mb-8 text-muted-foreground">
        Merci pour votre commande. Votre numéro de commande est :
      </p>
      <div className="mb-8 inline-block rounded-lg bg-muted px-6 py-3">
        <span className="text-2xl font-mono font-bold">{order.orderNumber}</span>
      </div>

      <Card className="text-left">
        <CardHeader>
          <CardTitle>Récapitulatif</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded bg-muted">
                <img src={item.product.images[0]?.url} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <PriceDisplay amount={item.total} size="sm" />
            </div>
          ))}

          <Separator />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sous-total</span>
              <PriceDisplay amount={order.subtotal} size="sm" />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Livraison</span>
              <PriceDisplay amount={order.shippingCost} size="sm" />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">TVA</span>
              <PriceDisplay amount={order.taxAmount} size="sm" />
            </div>
            <Separator />
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <PriceDisplay amount={order.total} size="lg" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-center gap-4">
        <Button variant="outline" asChild>
          <Link to="/dashboard/orders">
            <Package className="mr-2 h-4 w-4" />
            Suivre ma commande
          </Link>
        </Button>
        <Button asChild>
          <Link to="/">
            {t('Continuer mes achats')}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
