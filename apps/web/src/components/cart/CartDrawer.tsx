import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, ShoppingCart } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { ScrollArea } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { t } = useTranslation();
  const { cart, updateQuantity, removeItem, toggleSaveForLater } = useCart();

  const activeItems = cart?.items?.filter((item) => !item.savedForLater) ?? [];
  const savedItems = cart?.items?.filter((item) => item.savedForLater) ?? [];

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
      )}
      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 w-full max-w-md border-l bg-background shadow-xl transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <h2 className="font-semibold">{t('cart.title')}</h2>
              {cart && <span className="text-sm text-muted-foreground">({cart.itemCount})</span>}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {!cart || activeItems.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={<ShoppingCart className="h-12 w-12" />}
                title={t('cart.empty')}
                description="Parcourez notre catalogue et ajoutez des articles"
                action={
                  <Button asChild>
                    <Link to="/shop" onClick={onClose}>Découvrir nos produits</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 px-4">
                <div className="py-4 space-y-1">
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
                {savedItems.length > 0 && (
                  <>
                    <Separator />
                    <p className="py-2 text-sm text-muted-foreground">
                      {savedItems.length} article{savedItems.length > 1 ? 's' : ''} sauvegardé{savedItems.length > 1 ? 's' : ''}
                    </p>
                    {savedItems.map((item) => (
                      <CartItem
                        key={item.id}
                        item={item}
                        onUpdateQuantity={updateQuantity}
                        onRemove={removeItem}
                        onToggleSave={toggleSaveForLater}
                      />
                    ))}
                  </>
                )}
              </ScrollArea>

              <div className="border-t p-4 space-y-4">
                {cart && <CartSummary cart={cart} />}
                <Button className="w-full" size="lg" asChild>
                  <Link to="/checkout" onClick={onClose}>{t('cart.checkout')}</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
