import { Helmet } from 'react-helmet-async';
import { CartPage as CartSection } from '@/components/cart/CartPage';

export default function CartPage() {
  return (
    <>
      <Helmet>
        <title>Panier - ElectronMarket</title>
      </Helmet>
      <CartSection />
    </>
  );
}
