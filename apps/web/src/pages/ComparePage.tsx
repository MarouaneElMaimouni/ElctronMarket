import { Helmet } from 'react-helmet-async';
import { ComparePage as CompareSection } from '@/components/compare/ComparePage';

export default function ComparePage() {
  return (
    <>
      <Helmet>
        <title>Comparer - ElectronMarket</title>
      </Helmet>
      <CompareSection />
    </>
  );
}
