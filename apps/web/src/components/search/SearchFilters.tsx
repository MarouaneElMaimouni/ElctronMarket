import { useTranslation } from 'react-i18next';
import { Slider } from '@electron-marketplace/ui';
import { Checkbox } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { useCategories } from '@/hooks/useProducts';

interface SearchFiltersProps {
  filters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function SearchFilters({ filters, onFilterChange, onClear }: SearchFiltersProps) {
  const { t } = useTranslation();
  const { data: categories } = useCategories();

  const parentCategories = categories?.filter((c) => !c.parentId) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filtres</h3>
        <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" onClick={onClear}>
          Réinitialiser
        </Button>
      </div>
      <Separator />

      <div className="space-y-3">
        <h4 className="text-sm font-medium">Catégorie</h4>
        <div className="space-y-2">
          {parentCategories.map((cat) => (
            <Label key={cat.id} className="flex items-center gap-2 font-normal">
              <Checkbox
                checked={filters.categoryId === cat.id}
                onCheckedChange={() => onFilterChange('categoryId', filters.categoryId === cat.id ? '' : cat.id)}
              />
              {cat.name}
            </Label>
          ))}
        </div>
      </div>
      <Separator />

      <div className="space-y-3">
        <h4 className="text-sm font-medium">Prix</h4>
        <Slider
          defaultValue={[0, 1000]}
          max={5000}
          step={10}
          onValueChange={([min, max]) => {
            onFilterChange('minPrice', String(min));
            onFilterChange('maxPrice', String(max));
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{filters.minPrice || 0} €</span>
          <span>{filters.maxPrice || 1000} €</span>
        </div>
      </div>
      <Separator />

      <div className="space-y-3">
        <h4 className="text-sm font-medium">État</h4>
        {['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'].map((condition) => (
          <Label key={condition} className="flex items-center gap-2 font-normal">
            <Checkbox
              checked={filters.condition === condition}
              onCheckedChange={() => onFilterChange('condition', filters.condition === condition ? '' : condition)}
            />
            {condition === 'NEW' ? 'Neuf' : condition === 'LIKE_NEW' ? 'Comme neuf' : condition === 'GOOD' ? 'Bon état' : 'État correct'}
          </Label>
        ))}
      </div>
      <Separator />

      <div className="space-y-3">
        <h4 className="text-sm font-medium">Note minimale</h4>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Button
              key={star}
              variant={Number(filters.minRating) >= star ? 'default' : 'outline'}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onFilterChange('minRating', String(star))}
            >
              {star}
            </Button>
          ))}
        </div>
      </div>
      <Separator />

      <div className="space-y-3">
        <Label className="flex items-center gap-2 font-normal">
          <Checkbox
            checked={filters.inStock === 'true'}
            onCheckedChange={() => onFilterChange('inStock', filters.inStock === 'true' ? '' : 'true')}
          />
          En stock uniquement
        </Label>
      </div>
    </div>
  );
}
