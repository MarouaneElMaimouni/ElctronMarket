import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Badge } from '@electron-marketplace/ui';
import type { ProductVariantData } from '@electron-marketplace/types';

interface ProductVariantsProps {
  variants: ProductVariantData[];
  selectedVariant: ProductVariantData | null;
  onSelect: (variant: ProductVariantData) => void;
}

export function ProductVariants({ variants, selectedVariant, onSelect }: ProductVariantsProps) {
  const { t } = useTranslation();

  if (!variants.length) return null;

  const attributeKeys = [...new Set(variants.flatMap((v) => Object.keys(v.attributes)))];

  return (
    <div className="space-y-4">
      {attributeKeys.map((key) => {
        const values = [...new Set(variants.map((v) => v.attributes[key]).filter(Boolean))];
        return (
          <div key={key}>
            <p className="mb-2 text-sm font-medium capitalize">{key}</p>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const matchingVariant = variants.find((v) => v.attributes[key] === value);
                const isSelected = selectedVariant?.attributes[key] === value;
                const isDisabled = !matchingVariant || matchingVariant.stock === 0;
                return (
                  <button
                    key={value}
                    disabled={isDisabled}
                    onClick={() => matchingVariant && onSelect(matchingVariant)}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-sm transition-colors',
                      isSelected && 'border-primary bg-primary/10 text-primary',
                      !isSelected && !isDisabled && 'hover:border-muted-foreground',
                      isDisabled && 'cursor-not-allowed opacity-40 line-through'
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {selectedVariant && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>SKU: {selectedVariant.sku}</span>
          <Badge variant={selectedVariant.stock > 0 ? 'success' : 'destructive'}>
            {selectedVariant.stock > 0 ? t('product.inStock') : t('product.outOfStock')}
          </Badge>
        </div>
      )}
    </div>
  );
}
