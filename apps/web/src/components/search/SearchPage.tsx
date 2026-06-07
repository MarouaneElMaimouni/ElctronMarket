import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSearchProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useProducts';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SearchFilters } from './SearchFilters';
import { SearchSort } from './SearchSort';
import { ActiveFilters } from './ActiveFilters';
import { Button } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { SlidersHorizontal, X } from 'lucide-react';

export function SearchPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const query = searchParams.get('q') || '';
  const categorySlug = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'relevance';

  const filters: Record<string, string> = {
    categoryId: searchParams.get('categoryId') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    condition: searchParams.get('condition') || '',
    minRating: searchParams.get('minRating') || '',
    inStock: searchParams.get('inStock') || '',
    brand: searchParams.get('brand') || '',
  };

  const { data: results, isLoading } = useSearchProducts(query, { sort, ...filters });
  const { data: categories } = useCategories();

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', value);
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({ q: query });
  };

  const activeFilterChips = Object.entries(filters)
    .filter(([, v]) => v)
    .map(([key, value]) => ({
      key,
      label: key === 'categoryId'
        ? 'Catégorie'
        : key === 'minPrice'
        ? 'Prix min'
        : key === 'maxPrice'
        ? 'Prix max'
        : key === 'condition'
        ? 'État'
        : key === 'minRating'
        ? 'Note'
        : key,
      value,
    }));

  return (
    <div className="container-main py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            {query ? `Résultats pour "${query}"` : categorySlug ? `Catégorie: ${categorySlug}` : t('nav.shop')}
          </h1>
          {results && (
            <p className="text-sm text-muted-foreground">
              {results.meta.total} produit{results.meta.total > 1 ? 's' : ''} trouvé{results.meta.total > 1 ? 's' : ''}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <SearchSort value={sort} onChange={handleSortChange} />
          <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ActiveFilters
        filters={activeFilterChips}
        onRemove={(key) => handleFilterChange(key, '')}
        onClearAll={clearFilters}
        totalResults={results?.meta.total}
      />

      <Separator className="my-6" />

      <div className="flex gap-8">
        <aside className={`w-64 shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="sticky top-24">
            <SearchFilters filters={filters} onFilterChange={handleFilterChange} onClear={clearFilters} />
          </div>
        </aside>

        <div className="flex-1">
          <ProductGrid
            products={results?.data ?? []}
            isLoading={isLoading}
            layout={layout}
            onLayoutChange={setLayout}
          />
        </div>
      </div>
    </div>
  );
}
