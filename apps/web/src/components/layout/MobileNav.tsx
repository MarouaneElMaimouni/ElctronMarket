import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, ShoppingBag, Heart, ShoppingCart, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Badge } from '@electron-marketplace/ui';

export function MobileNav() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { itemCount } = useCart();

  const navItems = [
    { href: '/', label: t('nav.home'), icon: Home },
    { href: '/shop', label: t('nav.shop'), icon: ShoppingBag },
    { href: '/wishlist', label: t('nav.wishlist'), icon: Heart },
    { href: '/cart', label: t('nav.cart'), icon: ShoppingCart, badge: itemCount },
    { href: isAuthenticated ? '/dashboard' : '/login', label: isAuthenticated ? t('nav.profile') : t('nav.login'), icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background lg:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ href, label, icon: Icon, badge }) => {
          const isActive = location.pathname === href || (href !== '/' && location.pathname.startsWith(href));
          return (
            <Link
              key={href}
              to={href}
              className={cn(
                'relative flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-16">{label}</span>
              {badge && badge > 0 ? (
                <Badge variant="destructive" className="absolute -right-1 -top-1 h-4 min-w-[16px] rounded-full px-1 text-[10px]">
                  {badge > 99 ? '99+' : badge}
                </Badge>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
