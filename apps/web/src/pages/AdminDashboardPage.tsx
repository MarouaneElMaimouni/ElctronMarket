import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminUsers } from '@/components/admin/AdminUsers';
import { AdminEmployees } from '@/components/admin/AdminEmployees';
import { AdminProducts } from '@/components/admin/AdminProducts';
import { AdminOrders } from '@/components/admin/AdminOrders';
import { AdminCategories } from '@/components/admin/AdminCategories';
import { AdminCoupons } from '@/components/admin/AdminCoupons';
import { AdminBanners } from '@/components/admin/AdminBanners';
import { AdminDisputes } from '@/components/admin/AdminDisputes';
import { AdminLogs } from '@/components/admin/AdminLogs';
import { AdminFinancialReports } from '@/components/admin/AdminFinancialReports';

export default function AdminDashboardPage() {
  return (
    <>
      <Helmet>
        <title>Administration - ElectronMarket</title>
      </Helmet>
      <AdminLayout>
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="employees" element={<AdminEmployees />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="disputes" element={<AdminDisputes />} />
          <Route path="logs" element={<AdminLogs />} />
          <Route path="financial-reports" element={<AdminFinancialReports />} />
        </Routes>
      </AdminLayout>
    </>
  );
}
