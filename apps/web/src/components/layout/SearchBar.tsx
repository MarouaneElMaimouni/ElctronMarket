import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Mic, X } from 'lucide-react';
import { Input } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearchProducts } from '@/hooks/useProducts';
import { SearchSuggestions } from '@/components/search/SearchSuggestions';
import { VoiceSearch } from '@/components/search/VoiceSearch';

export function SearchBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const { data: results } = useSearchProducts(debouncedQuery, { limit: 5 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  const handleVoiceResult = (transcript: string) => {
    setQuery(transcript);
    setVoiceOpen(false);
    if (transcript.trim()) {
      navigate(`/search?q=${encodeURIComponent(transcript.trim())}`);
    }
  };

  return (
    <div ref={ref} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t('common.search')}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-9 pr-20"
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 gap-0.5">
          {query && (
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => setQuery('')}>
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => setVoiceOpen(true)}>
            <Mic className="h-3.5 w-3.5" />
          </Button>
        </div>
      </form>

      {isOpen && debouncedQuery && (
        <SearchSuggestions query={debouncedQuery} results={results?.data ?? []} onClose={() => setIsOpen(false)} />
      )}

      {voiceOpen && <VoiceSearch onResult={handleVoiceResult} onClose={() => setVoiceOpen(false)} />}
    </div>
  );
}
