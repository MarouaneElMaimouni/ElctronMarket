import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import type { ProductData } from '@electron-marketplace/types';

interface SearchSuggestionsProps {
  query: string;
  results: ProductData[];
  onClose: () => void;
}

export function SearchSuggestions({ query, results, onClose }: SearchSuggestionsProps) {
  if (!query) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border bg-card shadow-lg animate-fade-in">
      {results.length > 0 ? (
        <div className="py-2">
          <p className="px-3 py-1 text-xs text-muted-foreground">Produits</p>
          {results.map((product) => {
            const image = product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url;
            return (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2 hover:bg-accent"
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                  {image && <img src={image} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">{product.title}</p>
                  <p className="text-xs text-muted-foreground">{product.price.toLocaleString()} €</p>
                </div>
              </Link>
            );
          })}
          <Link
            to={`/search?q=${encodeURIComponent(query)}`}
            onClick={onClose}
            className="flex items-center gap-2 border-t px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
          >
            <Search className="h-4 w-4" />
            Voir tous les résultats pour &quot;{query}&quot;
          </Link>
        </div>
      ) : (
        <div className="px-3 py-6 text-center text-sm text-muted-foreground">
          Aucun résultat pour &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
