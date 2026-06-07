import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCategories } from '@/hooks/useProducts';
import { Skeleton } from '@electron-marketplace/ui';

const categoryImages: Record<string, string> = {
  electronique: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=300&h=300&fit=crop',
  smartphones: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=300&fit=crop',
  'ordinateurs-portables': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=300&fit=crop',
  audio: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop',
};

export function CategoryGrid() {
  const { t } = useTranslation();
  const { data: categories, isLoading } = useCategories();

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  const parentCategories = categories?.filter((c) => !c.parentId).slice(0, 6) ?? [];

  return (
    <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
      {parentCategories.map((cat, index) => {
        const img = categoryImages[cat.slug] || `https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop`;
        return (
          <Link key={cat.id} to={`/category/${cat.slug}`}>
            <div
              className="group card-hover relative overflow-hidden rounded-xl border bg-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
              <img
                src={img}
                alt={cat.name}
                className="h-28 w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute bottom-0 left-0 right-0 z-20 p-3">
                <span className="text-sm font-semibold text-white drop-shadow-lg">{cat.name}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
