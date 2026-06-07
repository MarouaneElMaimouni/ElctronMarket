import { useTranslation } from 'react-i18next';
import { useTrendingProducts } from '@/hooks/useProducts';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@electron-marketplace/ui';
import { ScrollArea, ScrollBar } from '@electron-marketplace/ui';

export function TrendingProducts() {
  const { t } = useTranslation();
  const { data: products, isLoading } = useTrendingProducts();

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-60 shrink-0 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!products?.length) return null;

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient-primary">Tendances</span> du moment
        </h2>
      </div>
      <ScrollArea className="w-full whitespace-nowrap rounded-xl">
        <div className="flex gap-4 pb-4">
          {products.map((product, index) => (
            <div key={product.id} className="w-60 shrink-0 animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}
