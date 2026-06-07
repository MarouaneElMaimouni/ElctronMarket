import { useState } from 'react';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Bell } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface PriceAlertFormProps {
  productId: string;
  currentPrice: number;
}

export function PriceAlertForm({ productId, currentPrice }: PriceAlertFormProps) {
  const [targetPrice, setTargetPrice] = useState(currentPrice);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post('/wishlist/price-alert', { productId, targetPrice });
      toast.success('Alerte de prix créée');
    } catch {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Bell className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="number"
          value={targetPrice}
          onChange={(e) => setTargetPrice(parseFloat(e.target.value))}
          className="pl-9"
        />
      </div>
      <Button variant="outline" onClick={handleSubmit} disabled={loading}>
        Alerter
      </Button>
    </div>
  );
}
