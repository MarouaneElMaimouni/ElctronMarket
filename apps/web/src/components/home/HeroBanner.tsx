import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { cn } from '@/lib/utils';

interface HeroSlide {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
}

const slides: HeroSlide[] = [
  {
    id: '1',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1400&h=500&fit=crop&q=80',
    title: 'Jusqu\'à -50% sur l\'électronique',
    subtitle: 'Profitez des soldes exceptionnelles sur les articles reconditionnés',
    cta: 'Voir les offres',
    href: '/deals',
  },
  {
    id: '2',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1400&h=500&fit=crop&q=80',
    title: 'Smartphones dernière génération',
    subtitle: 'Neufs et reconditionnés, tous les modèles disponibles',
    cta: 'Découvrir',
    href: '/category/smartphones',
  },
  {
    id: '3',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400&h=500&fit=crop&q=80',
    title: 'Vendez vos appareils',
    subtitle: 'Donnez une seconde vie à vos appareils électroniques',
    cta: 'Devenir vendeur',
    href: '/sell',
  },
];

export function HeroBanner() {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((prev) => (prev + 1) % slides.length), []);
  const prev = useCallback(() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length), []);

  useEffect(() => {
    const interval = setInterval(next, 5000);
    return () => clearInterval(interval);
  }, [next]);

  return (
    <div className="group relative overflow-hidden rounded-2xl hero-gradient">
      <div className="relative h-[300px] sm:h-[420px]">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={cn(
              'absolute inset-0 transition-all duration-700 ease-in-out',
              index === current ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            )}
          >
            <img src={slide.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
            <div className="relative z-10 flex h-full items-center px-8 sm:px-16">
              <div className="max-w-lg space-y-4" style={{ animation: index === current ? 'slide-up 0.6s ease-out' : 'none' }}>
                <h2 className="text-3xl font-bold text-white sm:text-4xl drop-shadow-lg">{slide.title}</h2>
                <p className="text-lg text-gray-200 drop-shadow">{slide.subtitle}</p>
                <Link to={slide.href}>
                  <Button size="lg" className="font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all duration-300 hover:scale-105">
                    {slide.cta}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2.5 text-foreground shadow-lg backdrop-blur-sm hover:bg-background transition-all hover:scale-110"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2.5 text-foreground shadow-lg backdrop-blur-sm hover:bg-background transition-all hover:scale-110"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={cn(
              'rounded-full transition-all duration-300',
              index === current
                ? 'w-8 h-2.5 bg-primary shadow-lg shadow-primary/50'
                : 'h-2.5 w-2.5 bg-white/60 hover:bg-white/80'
            )}
          />
        ))}
      </div>
    </div>
  );
}
