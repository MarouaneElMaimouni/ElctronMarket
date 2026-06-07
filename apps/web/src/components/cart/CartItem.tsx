import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Trash2, Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';
import type { CartItemData } from '@electron-marketplace/types';

interface CartItemProps {
  item: CartItemData;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  onToggleSave: (itemId: string) => void;
}

export function CartItem({ item, onUpdateQuantity, onRemove, onToggleSave }: CartItemProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(item.quantity);

  const imageUrl = item.product.images.find((img) => img.isPrimary)?.url ?? item.product.images[0]?.url ?? '/placeholder.png';

  const handleQuantityChange = (newQty: number) => {
    const clamped = Math.max(1, Math.min(newQty, item.product.stock));
    setQuantity(clamped);
    if (clamped !== item.quantity) {
      onUpdateQuantity(item.id, clamped);
    }
  };

  return (
    <div className={cn('flex gap-4 border-b py-4', item.savedForLater && 'opacity-60')}>
      <Link to={`/product/${item.product.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
        <img src={imageUrl} alt={item.product.title} className="h-full w-full object-cover" />
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <Link to={`/product/${item.product.slug}`} className="font-medium hover:text-primary line-clamp-1">
            {item.product.title}
          </Link>
          {item.variant && (
            <p className="text-xs text-muted-foreground">
              {Object.entries(item.variant.attributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
            </p>
          )}
          <p className="text-xs text-muted-foreground">Vendu par {item.product.sellerName}</p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!item.savedForLater && (
              <div className="flex items-center rounded-md border">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => handleQuantityChange(quantity - 1)}
                >
                  -
                </Button>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  min={1}
                  max={item.product.stock}
                  className="h-8 w-12 rounded-none border-0 text-center [appearance:textfield]"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => handleQuantityChange(quantity + 1)}
                >
                  +
                </Button>
              </div>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => onRemove(item.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => onToggleSave(item.id)}>
              {item.savedForLater ? <ShoppingBag className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
            </Button>
          </div>
          <PriceDisplay amount={item.total} size="sm" />
        </div>
      </div>
    </div>
  );
}
