import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { BuyerOrders } from '@/components/dashboard/BuyerOrders';
import { WishlistPage } from '@/components/dashboard/WishlistPage';
import { ProfilePage } from '@/components/dashboard/ProfilePage';
import { AddressesPage } from '@/components/dashboard/AddressesPage';

export default function DashboardPage() {
  return (
    <>
      <Helmet>
        <title>Tableau de bord - ElectronMarket</title>
      </Helmet>
      <DashboardLayout>
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route path="orders" element={<BuyerOrders />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="addresses" element={<AddressesPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Routes>
      </DashboardLayout>
    </>
  );
}
