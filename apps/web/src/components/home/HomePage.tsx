import { HeroBanner } from './HeroBanner';
import { CategoryGrid } from './CategoryGrid';
import { TrendingProducts } from './TrendingProducts';
import { BestOffers } from './BestOffers';
import { NewArrivals } from './NewArrivals';
import { PopularBrands } from './PopularBrands';
import { TrustedSellers } from './TrustedSellers';

export function HomePage() {
  return (
    <div className="space-y-16 py-8">
      <div className="container-main">
        <HeroBanner />
      </div>
      <div className="container-main">
        <CategoryGrid />
      </div>
      <div className="container-main">
        <TrendingProducts />
      </div>
      <div className="container-main">
        <BestOffers />
      </div>
      <div className="container-main">
        <NewArrivals />
      </div>
      <div className="container-main">
        <PopularBrands />
      </div>
      <div className="container-main">
        <TrustedSellers />
      </div>
    </div>
  );
}
