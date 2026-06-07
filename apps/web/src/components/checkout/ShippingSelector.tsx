import { useTranslation } from 'react-i18next';
import { RadioGroup, RadioGroupItem } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Truck, Zap, Store } from 'lucide-react';
import { ShippingMethod } from '@electron-marketplace/types';
import { cn } from '@/lib/utils';

interface ShippingOption {
  method: ShippingMethod;
  label: string;
  description: string;
  price: number;
  icon: typeof Truck;
  estimatedDays: string;
}

const shippingOptions: ShippingOption[] = [
  {
    method: ShippingMethod.STANDARD,
    label: 'Standard',
    description: 'Livraison en point relais',
    price: 4.99,
    icon: Truck,
    estimatedDays: '3-5 jours',
  },
  {
    method: ShippingMethod.EXPRESS,
    label: 'Express',
    description: 'Livraison à domicile en 24h',
    price: 9.99,
    icon: Zap,
    estimatedDays: '1-2 jours',
  },
  {
    method: ShippingMethod.STORE_PICKUP,
    label: 'Retrait en magasin',
    description: 'Gratuit sous 24h',
    price: 0,
    icon: Store,
    estimatedDays: '24h',
  },
];

interface ShippingSelectorProps {
  value: ShippingMethod;
  onChange: (method: ShippingMethod) => void;
}

export function ShippingSelector({ value, onChange }: ShippingSelectorProps) {
  const { t } = useTranslation();

  return (
    <RadioGroup value={value} onValueChange={(v) => onChange(v as ShippingMethod)} className="grid gap-3">
      {shippingOptions.map((opt) => {
        const Icon = opt.icon;
        return (
          <Label key={opt.method} className="cursor-pointer">
            <Card className={cn('transition-all', value === opt.method && 'border-primary ring-1 ring-primary')}>
              <CardContent className="flex items-center gap-4 p-4">
                <RadioGroupItem value={opt.method} className="shrink-0" />
                <Icon className="h-6 w-6 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-medium">{opt.label}</p>
                  <p className="text-sm text-muted-foreground">{opt.description}</p>
                  <p className="text-xs text-muted-foreground">Estimé: {opt.estimatedDays}</p>
                </div>
                <span className="font-semibold">
                  {opt.price === 0 ? 'Gratuit' : `${opt.price.toFixed(2)} €`}
                </span>
              </CardContent>
            </Card>
          </Label>
        );
      })}
    </RadioGroup>
  );
}
