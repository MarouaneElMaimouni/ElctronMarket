import { X } from 'lucide-react';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';

interface FilterChip {
  key: string;
  label: string;
  value: string;
}

interface ActiveFiltersProps {
  filters: FilterChip[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
  totalResults?: number;
}

export function ActiveFilters({ filters, onRemove, onClearAll, totalResults }: ActiveFiltersProps) {
  if (!filters.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {totalResults !== undefined && (
        <span className="text-sm text-muted-foreground">
          {totalResults} résultat{totalResults > 1 ? 's' : ''}
        </span>
      )}
      {filters.map((filter) => (
        <Badge key={filter.key} variant="secondary" className="gap-1 pr-1">
          {filter.label}: {filter.value}
          <button onClick={() => onRemove(filter.key)} className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20">
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={onClearAll}>
        Tout effacer
      </Button>
    </div>
  );
}
