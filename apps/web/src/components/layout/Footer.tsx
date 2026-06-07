import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Input } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { Mail, Facebook, Twitter, Instagram, Linkedin, CreditCard } from 'lucide-react';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t bg-card relative overflow-hidden">
      <div className="absolute inset-0 hero-gradient pointer-events-none" />
      <div className="container-main py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="logo-zap">
                <defs>
                  <linearGradient id="zapGradF" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4e73df" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <path d="M17.5 2L6 18h8l-1.5 12L24 14h-8l1.5-12z" fill="url(#zapGradF)"                   stroke="#4e73df" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              <span className="text-lg font-bold">
                <span className="text-gradient-primary">Electro</span>
                <span className="text-foreground">Market</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              La plateforme leader de l'électronique d'occasion et neuve en Europe.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" asChild>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><Facebook className="h-4 w-4" /></a>
              </Button>
              <Button variant="outline" size="icon" asChild>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><Twitter className="h-4 w-4" /></a>
              </Button>
              <Button variant="outline" size="icon" asChild>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><Instagram className="h-4 w-4" /></a>
              </Button>
              <Button variant="outline" size="icon" asChild>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><Linkedin className="h-4 w-4" /></a>
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold">{t('footer.about')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary">Qui sommes-nous</Link></li>
              <li><Link to="/careers" className="hover:text-primary">Carrières</Link></li>
              <li><Link to="/press" className="hover:text-primary">Presse</Link></li>
              <li><Link to="/blog" className="hover:text-primary">Blog</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold">{t('footer.help')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/help" className="hover:text-primary">Centre d'aide</Link></li>
              <li><Link to="/shipping" className="hover:text-primary">Livraison</Link></li>
              <li><Link to="/returns" className="hover:text-primary">Retours</Link></li>
              <li><Link to="/contact" className="hover:text-primary">{t('footer.contact')}</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">{t('footer.newsletter')}</h4>
            <p className="text-sm text-muted-foreground">
              Recevez nos offres exclusives et nos nouveautés.
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="votre@email.com" className="pl-9" />
              </div>
              <Button>{t('footer.subscribe')}</Button>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ElectronMarket. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-3 text-muted-foreground">
            <CreditCard className="h-5 w-5" />
            <span className="text-xs">{t('footer.payments')}</span>
            <div className="flex gap-1">
              <span className="rounded border px-1.5 py-0.5 text-xs">Visa</span>
              <span className="rounded border px-1.5 py-0.5 text-xs">MC</span>
              <span className="rounded border px-1.5 py-0.5 text-xs">PayPal</span>
              <span className="rounded border px-1.5 py-0.5 text-xs">Stripe</span>
            </div>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link to="/terms" className="hover:text-primary">{t('footer.terms')}</Link>
            <Link to="/privacy" className="hover:text-primary">{t('footer.privacy')}</Link>
            <Link to="/cookies" className="hover:text-primary">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
