import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface CouponInputProps {
  onApply: (code: string) => Promise<void>;
  onRemove: () => Promise<void>;
  appliedCode?: string | null;
}

export function CouponInput({ onApply, onRemove, appliedCode }: CouponInputProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      await onApply(code.trim());
      toast.success('Code promo appliqué');
      setCode('');
    } catch {
      toast.error('Code promo invalide');
    } finally {
      setLoading(false);
    }
  };

  if (appliedCode) {
    return (
      <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm">
        <Tag className="h-4 w-4 text-green-600" />
        <span className="font-medium text-green-600">{appliedCode}</span>
        <Button variant="ghost" size="icon" className="ml-auto h-6 w-6" onClick={onRemove}>
          <X className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Input
        placeholder={t('cart.coupon')}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleApply()}
      />
      <Button variant="outline" onClick={handleApply} disabled={loading || !code.trim()}>
        {t('cart.apply')}
      </Button>
    </div>
  );
}
