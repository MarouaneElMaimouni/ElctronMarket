import { Helmet } from 'react-helmet-async';
import { HomePage as HomeSection } from '@/components/home/HomePage';

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>ElectronMarket - Achetez et vendez de l'électronique</title>
        <meta name="description" content="ElectronMarket est la plateforme leader pour l'achat et la vente de produits électroniques neufs et reconditionnés." />
      </Helmet>
      <HomeSection />
    </>
  );
}
