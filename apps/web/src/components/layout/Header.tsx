import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, ShoppingCart, User, Menu, X, Moon, Sun, Globe } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useTheme } from '@/providers/ThemeProvider';
import { SearchBar } from './SearchBar';
import { MegaMenu } from './MegaMenu';
import { UserMenu } from './UserMenu';

export function Header() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { itemCount } = useCart();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const langs = ['fr', 'en', 'ar'];
    const currentIndex = langs.indexOf(i18n.language);
    const nextLang = langs[(currentIndex + 1) % langs.length];
    i18n.changeLanguage(nextLang);
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = nextLang;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b glass">
      <div className="container-main">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Link to="/" className="group flex items-center gap-2">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="logo-zap"
              >
                <defs>
                  <linearGradient id="zapGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4e73df" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <path
                  d="M17.5 2L6 18h8l-1.5 12L24 14h-8l1.5-12z"
                  fill="url(#zapGrad)"
                  stroke="#4e73df"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-xl font-bold">
                <span className="text-gradient-primary">Electro</span>
                <span className="text-foreground">Market</span>
              </span>
            </Link>
            <div className="hidden lg:block">
              <MegaMenu />
            </div>
          </div>

          <div className="hidden flex-1 px-8 md:block max-w-xl">
            <SearchBar />
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleLanguage}>
              <Globe className="h-5 w-5" />
            </Button>

            <Link to="/wishlist">
              <Button variant="ghost" size="icon" aria-label={t('nav.wishlist')}>
                <Heart className="h-5 w-5" />
              </Button>
            </Link>

            <Link to="/cart" className="relative">
              <Button variant="ghost" size="icon" aria-label={t('nav.cart')}>
                <ShoppingCart className="h-5 w-5" />
              </Button>
              {itemCount > 0 && (
                <Badge variant="destructive" className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs">
                  {itemCount > 99 ? '99+' : itemCount}
                </Badge>
              )}
            </Link>

            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <Link to="/login">
                <Button variant="ghost" size="icon" aria-label={t('nav.login')}>
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="md:hidden pb-3">
          <SearchBar />
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t bg-background lg:hidden">
          <nav className="container-main py-4 space-y-2">
            <Link to="/" className="block py-2 text-sm font-medium">{t('nav.home')}</Link>
            <Link to="/shop" className="block py-2 text-sm font-medium">{t('nav.shop')}</Link>
            <Link to="/categories" className="block py-2 text-sm font-medium">{t('nav.categories')}</Link>
            <Link to="/deals" className="block py-2 text-sm font-medium">{t('nav.deals')}</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="block py-2 text-sm font-medium">{t('nav.dashboard')}</Link>
                <Link to="/messages" className="block py-2 text-sm font-medium">Messages</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-sm font-medium">{t('nav.login')}</Link>
                <Link to="/register" className="block py-2 text-sm font-medium">{t('nav.register')}</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
