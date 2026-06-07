import { Helmet } from 'react-helmet-async';
import { WishlistList } from '@/components/wishlist/WishlistList';

export default function WishlistPage() {
  return (
    <>
      <Helmet>
        <title>Mes favoris - ElectronMarket</title>
      </Helmet>
      <WishlistList />
    </>
  );
}
