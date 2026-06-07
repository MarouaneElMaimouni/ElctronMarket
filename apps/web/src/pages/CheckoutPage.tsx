import { Helmet } from 'react-helmet-async';
import { CheckoutPage as CheckoutSection } from '@/components/checkout/CheckoutPage';

export default function CheckoutPage() {
  return (
    <>
      <Helmet>
        <title>Commande - ElectronMarket</title>
      </Helmet>
      <CheckoutSection />
    </>
  );
}
