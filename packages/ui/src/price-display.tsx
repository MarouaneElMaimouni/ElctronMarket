import { cn } from './lib/utils';

interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriceDisplay = ({ price, compareAtPrice, currency = 'EUR', size = 'md', className }: PriceDisplayProps) => {
  const format = (amount: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount);

  const sizes = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' };

  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('font-bold text-foreground', sizes[size])}>
        {format(price)}
      </span>
      {compareAtPrice && compareAtPrice > price && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            {format(compareAtPrice)}
          </span>
          <span className="text-xs font-medium text-green-600 dark:text-green-400">
            -{Math.round(((compareAtPrice - price) / compareAtPrice) * 100)}%
          </span>
        </>
      )}
    </div>
  );
};
