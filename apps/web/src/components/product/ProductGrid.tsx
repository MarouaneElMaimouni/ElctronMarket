import { LayoutGrid, List } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';
import { ProductCard } from './ProductCard';
import type { ProductData } from '@electron-marketplace/types';

interface ProductGridProps {
  products: ProductData[];
  isLoading?: boolean;
  layout?: 'grid' | 'list';
  onLayoutChange?: (layout: 'grid' | 'list') => void;
}

export function ProductGrid({ products, isLoading, layout = 'grid', onLayoutChange }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className={cn(
        'grid gap-4',
        layout === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'
      )}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-muted-foreground">
        <p className="text-lg">Aucun produit trouvé</p>
      </div>
    );
  }

  return (
    <div>
      {onLayoutChange && (
        <div className="mb-4 flex items-center justify-end gap-2">
          <Button
            variant={layout === 'grid' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => onLayoutChange('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={layout === 'list' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => onLayoutChange('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      )}
      <div
        className={cn(
          'grid gap-4',
          layout === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'
        )}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} variant={layout === 'list' ? 'compact' : 'default'} />
        ))}
      </div>
    </div>
  );
}
