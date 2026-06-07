import { Helmet } from 'react-helmet-async';
import { SearchPage } from '@/components/search/SearchPage';

export default function ShopPage() {
  return (
    <>
      <Helmet>
        <title>Boutique - ElectronMarket</title>
      </Helmet>
      <SearchPage />
    </>
  );
}
