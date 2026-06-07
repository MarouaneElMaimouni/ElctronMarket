import { useTranslation } from 'react-i18next';
import { Separator } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import type { CartData } from '@electron-marketplace/types';

interface CartSummaryProps {
  cart: CartData;
}

export function CartSummary({ cart }: CartSummaryProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3 rounded-lg border p-6">
      <h3 className="font-semibold">{t('cart.title')}</h3>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('cart.subtotal')}</span>
          <PriceDisplay amount={cart.subtotal} size="sm" />
        </div>
        {cart.discountAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-600">Réduction</span>
            <span className="text-green-600">-{cart.discountAmount.toFixed(2)} €</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('cart.shipping')}</span>
          <span>{cart.shippingCost === 0 ? 'Gratuit' : <PriceDisplay amount={cart.shippingCost} size="sm" />}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('cart.tax')}</span>
          <PriceDisplay amount={cart.taxAmount} size="sm" />
        </div>
      </div>
      <Separator />
      <div className="flex justify-between text-lg font-bold">
        <span>{t('cart.total')}</span>
        <PriceDisplay amount={cart.total} size="lg" />
      </div>
    </div>
  );
}
