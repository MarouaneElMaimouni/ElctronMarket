import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Heart, BarChart3, Share2 } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { useCart } from '@/hooks/useCart';
import { useAddToWishlist } from '@/hooks/useWishlist';
import toast from 'react-hot-toast';
import type { ProductData } from '@electron-marketplace/types';

interface ProductActionsProps {
  product: ProductData;
  variantId?: string;
}

export function ProductActions({ product, variantId }: ProductActionsProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const addToWishlist = useAddToWishlist();

  const isOutOfStock = product.stock === 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    try {
      await addItem({ productId: product.id, variantId, quantity });
      toast.success('Ajouté au panier');
    } catch {
      toast.error('Erreur lors de l\'ajout au panier');
    }
  };

  const handleAddToWishlist = () => {
    addToWishlist.mutate(product.id);
    toast.success('Ajouté aux favoris');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: product.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Lien copié');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-none"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
          >
            -
          </Button>
          <Input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min={1}
            max={product.stock}
            className="h-9 w-14 rounded-none border-0 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-none"
            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
          >
            +
          </Button>
        </div>

        <Button size="lg" className="flex-1" disabled={isOutOfStock} onClick={handleAddToCart}>
          <ShoppingCart className="mr-2 h-5 w-5" />
          {isOutOfStock ? t('product.outOfStock') : t('product.addToCart')}
        </Button>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={handleAddToWishlist}>
          <Heart className="mr-1 h-4 w-4" />
          {t('product.addToWishlist')}
        </Button>
        <Button variant="outline" size="sm" className="flex-1" asChild>
          <a href={`/compare?product=${product.id}`}>
            <BarChart3 className="mr-1 h-4 w-4" />
            {t('product.compare')}
          </a>
        </Button>
        <Button variant="outline" size="icon" onClick={handleShare}>
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
