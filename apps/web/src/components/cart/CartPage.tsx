import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { useCart } from '@/hooks/useCart';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { CouponInput } from './CouponInput';

export function CartPage() {
  const { t } = useTranslation();
  const { cart, updateQuantity, removeItem, toggleSaveForLater, applyCoupon, removeCoupon } = useCart();

  const activeItems = cart?.items?.filter((item) => !item.savedForLater) ?? [];
  const savedItems = cart?.items?.filter((item) => item.savedForLater) ?? [];

  if (!cart || activeItems.length === 0) {
    return (
      <div className="py-16 container-main">
        <EmptyState
          icon={<ShoppingCart className="h-16 w-16" />}
          title={t('cart.empty')}
          description="Ajoutez des articles à votre panier pour commencer"
          action={
            <Button asChild>
              <Link to="/shop">{t('Continuer mes achats')}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="py-8 container-main">
      <h1 className="mb-8 text-2xl font-bold">{t('cart.title')} ({cart.itemCount})</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="divide-y">
            {activeItems.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
                onToggleSave={toggleSaveForLater}
              />
            ))}
          </div>

          <div className="mt-4">
            <CouponInput onApply={applyCoupon} onRemove={removeCoupon} appliedCode={cart.couponCode} />
          </div>

          {savedItems.length > 0 && (
            <div className="mt-8">
              <Separator className="mb-4" />
              <h2 className="mb-4 font-semibold">{t('cart.saveForLater')} ({savedItems.length})</h2>
              <div className="divide-y">
                {savedItems.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                    onToggleSave={toggleSaveForLater}
                  />
                ))}
              </div>
            </div>
          )}

          <Link to="/shop" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            {t('Continuer mes achats')}
          </Link>
        </div>

        <div className="space-y-4">
          <CartSummary cart={cart} />
          <Button className="w-full" size="lg" asChild>
            <Link to="/checkout">{t('cart.checkout')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
