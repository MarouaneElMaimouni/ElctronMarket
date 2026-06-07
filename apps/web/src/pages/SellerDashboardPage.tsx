import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { SellerProducts } from '@/components/dashboard/SellerProducts';
import { SellerProductForm } from '@/components/dashboard/SellerProductForm';
import { SellerOrders } from '@/components/dashboard/SellerOrders';
import { SellerAnalytics } from '@/components/dashboard/SellerAnalytics';
import { SellerReviews } from '@/components/dashboard/SellerReviews';
import { SellerVerification } from '@/components/dashboard/SellerVerification';
import { ReferralProgram } from '@/components/dashboard/ReferralProgram';

export default function SellerDashboardPage() {
  return (
    <>
      <Helmet>
        <title>Espace vendeur - ElectronMarket</title>
      </Helmet>
      <DashboardLayout>
        <Routes>
          <Route index element={<SellerAnalytics />} />
          <Route path="products" element={<SellerProducts />} />
          <Route path="products/new" element={<SellerProductForm />} />
          <Route path="products/:id/edit" element={<SellerProductForm />} />
          <Route path="orders" element={<SellerOrders />} />
          <Route path="analytics" element={<SellerAnalytics />} />
          <Route path="reviews" element={<SellerReviews />} />
          <Route path="verification" element={<SellerVerification />} />
          <Route path="referral" element={<ReferralProgram />} />
        </Routes>
      </DashboardLayout>
    </>
  );
}
