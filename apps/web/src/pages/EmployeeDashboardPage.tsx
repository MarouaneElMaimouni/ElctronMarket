import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { EmployeeProducts } from '@/components/employee/EmployeeProducts';
import { EmployeeProductForm } from '@/components/employee/EmployeeProductForm';

export default function EmployeeDashboardPage() {
  return (
    <>
      <Helmet>
        <title>Espace employé - ElectronMarket</title>
      </Helmet>
      <DashboardLayout>
        <Routes>
          <Route index element={<EmployeeProducts />} />
          <Route path="products" element={<EmployeeProducts />} />
          <Route path="products/new" element={<EmployeeProductForm />} />
          <Route path="products/:id/edit" element={<EmployeeProductForm />} />
        </Routes>
      </DashboardLayout>
    </>
  );
}
