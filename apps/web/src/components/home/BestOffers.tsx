import { useTranslation } from 'react-i18next';
import { useBestOffers } from '@/hooks/useProducts';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@electron-marketplace/ui';

export function BestOffers() {
  const { t } = useTranslation();
  const { data: products, isLoading } = useBestOffers();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!products?.length) return null;

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient-primary">Meilleures</span> offres
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <div key={product.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
