import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Zap } from 'lucide-react';
import { useCategories } from '@/hooks/useProducts';
import { Skeleton } from '@electron-marketplace/ui';

const categoryImages: Record<string, string> = {
  electronique: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=40&h=40&fit=crop',
  smartphones: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=40&h=40&fit=crop',
  'ordinateurs-portables': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=40&h=40&fit=crop',
  audio: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=40&h=40&fit=crop',
};

export function MegaMenu() {
  const { t } = useTranslation();
  const { data: categories, isLoading } = useCategories();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = (id: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveCategory(id);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveCategory(null), 200);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center gap-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-16" />
      </div>
    );
  }

  const parentCategories = categories?.filter((c) => !c.parentId) ?? [];

  return (
    <nav className="flex items-center gap-1" onMouseLeave={handleMouseLeave}>
      <Link to="/shop" className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors">
        {t('nav.shop')}
      </Link>
      {parentCategories.slice(0, 5).map((cat) => (
        <div
          key={cat.id}
          className="relative"
          onMouseEnter={() => handleMouseEnter(cat.id)}
        >
          <Link
            to={`/category/${cat.slug}`}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium hover:text-primary transition-colors ${
              activeCategory === cat.id ? 'text-primary' : ''
            }`}
          >
            <div className="h-5 w-5 overflow-hidden rounded-full">
              <img src={categoryImages[cat.slug] || ''} alt="" className="h-full w-full object-cover" />
            </div>
            {cat.name}
            {cat.children && cat.children.length > 0 && <ChevronDown className="h-3 w-3" />}
          </Link>
          {activeCategory === cat.id && cat.children && cat.children.length > 0 && (
            <div className="absolute left-0 top-full z-50 w-56 rounded-xl border bg-card p-3 shadow-xl animate-scale-in">
              <div className="grid gap-1">
                {cat.children.map((child) => (
                  <Link
                    key={child.id}
                    to={`/category/${child.slug}`}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                    onClick={() => setActiveCategory(null)}
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
      <Link to="/deals" className="relative px-3 py-2 text-sm font-medium text-destructive hover:text-destructive/80 transition-colors">
        <span className="relative">{t('nav.deals')}</span>
        <span className="absolute -right-1 -top-1 flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
        </span>
      </Link>
    </nav>
  );
}
