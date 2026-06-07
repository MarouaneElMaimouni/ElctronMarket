import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@electron-marketplace/ui';

interface SearchSortProps {
  value: string;
  onChange: (value: string) => void;
}

const sortOptions = [
  { value: 'relevance', label: 'Pertinence' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'newest', label: 'Plus récents' },
  { value: 'rating', label: 'Meilleures notes' },
  { value: 'sales', label: 'Plus vendus' },
];

export function SearchSort({ value, onChange }: SearchSortProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Trier par" />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
