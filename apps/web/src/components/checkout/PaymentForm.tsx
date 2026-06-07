import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { RadioGroup, RadioGroupItem } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { CreditCard, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentFormProps {
  onSubmit: (paymentMethodId: string) => Promise<void>;
  isLoading?: boolean;
}

export function PaymentForm({ onSubmit, isLoading }: PaymentFormProps) {
  const { t } = useTranslation();
  const [paymentMethod, setPaymentMethod] = useState('card');

  const handleSubmit = async () => {
    await onSubmit(paymentMethod);
  };

  return (
    <div className="space-y-6">
      <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid gap-3">
        <Label className="cursor-pointer">
          <Card className={cn('transition-all', paymentMethod === 'card' && 'border-primary ring-1 ring-primary')}>
            <CardContent className="flex items-center gap-4 p-4">
              <RadioGroupItem value="card" className="shrink-0" />
              <CreditCard className="h-6 w-6 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium">Carte bancaire</p>
                <p className="text-sm text-muted-foreground">Visa, Mastercard, American Express</p>
              </div>
            </CardContent>
          </Card>
        </Label>

        <Label className="cursor-pointer">
          <Card className={cn('transition-all', paymentMethod === 'paypal' && 'border-primary ring-1 ring-primary')}>
            <CardContent className="flex items-center gap-4 p-4">
              <RadioGroupItem value="paypal" className="shrink-0" />
              <Landmark className="h-6 w-6 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium">PayPal</p>
                <p className="text-sm text-muted-foreground">Paiement sécurisé via PayPal</p>
              </div>
            </CardContent>
          </Card>
        </Label>
      </RadioGroup>

      {paymentMethod === 'card' && (
        <div className="rounded-lg border p-4">
          <div className="space-y-3">
            <div className="rounded-md border bg-muted/30 p-3 text-center text-sm text-muted-foreground">
              Interface Stripe Elements intégrée ici
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
                Date d'expiration
              </div>
              <div className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
                CVC
              </div>
            </div>
          </div>
        </div>
      )}

      <Button className="w-full" size="lg" onClick={handleSubmit} disabled={isLoading}>
        Payer
      </Button>
    </div>
  );
}
