import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@electron-marketplace/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCreateOrder } from '@/hooks/useOrders';
import { AddressForm } from './AddressForm';
import { ShippingSelector } from './ShippingSelector';
import { PaymentForm } from './PaymentForm';
import { CartSummary } from '@/components/cart/CartSummary';
import { ShippingMethod } from '@electron-marketplace/types';
import type { AddressInput } from '@electron-marketplace/types';

export function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { cart } = useCart();
  const createOrder = useCreateOrder();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<AddressInput | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(ShippingMethod.STANDARD);

  if (!cart || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const steps = [
    { title: 'Adresse de livraison', content: <AddressForm onSubmit={(data) => { setAddress(data); setStep(1); }} /> },
    { title: 'Mode de livraison', content: <ShippingSelector value={shippingMethod} onChange={(m) => setShippingMethod(m)} /> },
    { title: 'Paiement', content: <PaymentForm onSubmit={async () => { try { const order = await createOrder.mutateAsync({ shippingAddressId: 'temp', shippingMethod }); navigate(`/order-confirmation/${order.id}`); } catch {} }} isLoading={createOrder.isPending} /> },
  ];

  return (
    <div className="py-8">
      <h1 className="mb-8 text-2xl font-bold">{t('Commande')}</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${i <= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {i + 1}
                </div>
                <span className={`text-sm font-medium ${i <= step ? 'text-foreground' : 'text-muted-foreground hidden sm:inline'}`}>
                  {s.title}
                </span>
                {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground hidden sm:block" />}
              </div>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{steps[step].title}</CardTitle>
            </CardHeader>
            <CardContent>
              {steps[step].content}
              {step > 0 && (
                <Button variant="ghost" className="mt-4" onClick={() => setStep(step - 1)}>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Retour
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <div className="sticky top-24">
            <CartSummary cart={cart} />
            {step < 2 && (
              <Button className="mt-4 w-full" size="lg" onClick={() => setStep(step + 1)}>
                Suivant
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
