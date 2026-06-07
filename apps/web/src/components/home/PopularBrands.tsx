import { Link } from 'react-router-dom';
import { Card, CardContent } from '@electron-marketplace/ui';

const brands = [
  { name: 'Apple', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg', slug: 'apple' },
  { name: 'Samsung', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg', slug: 'samsung' },
  { name: 'Sony', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg', slug: 'sony' },
  { name: 'Dell', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg', slug: 'dell' },
  { name: 'HP', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg', slug: 'hp' },
  { name: 'LG', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/20/LG_symbol.svg', slug: 'lg' },
  { name: 'Bose', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/23/Bose_logo.svg', slug: 'bose' },
  { name: 'Canon', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/55/Canon_logo.svg', slug: 'canon' },
];

export function PopularBrands() {
  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient-primary">Marques</span> populaires
        </h2>
      </div>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-8">
        {brands.map((brand, index) => (
          <Link key={brand.slug} to={`/shop?brand=${brand.slug}`}>
            <Card className="card-hover group overflow-hidden border-2 border-transparent hover:border-primary/30 hover:shadow-md">
              <CardContent className="flex flex-col items-center gap-2 p-4">
                <img src={brand.logo} alt={brand.name} className="h-8 object-contain brightness-0 dark:invert transition-all duration-300 group-hover:scale-110" />
                <span className="text-xs font-medium">{brand.name}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
