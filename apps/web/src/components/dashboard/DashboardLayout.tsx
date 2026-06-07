import { DashboardSidebar, buyerNavSections, sellerNavSections, employeeNavSections } from '@/components/layout/DashboardSidebar';
import { DashboardTopbar } from '@/components/layout/DashboardTopbar';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@electron-marketplace/types';
import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();

  const sections = [
    ...buyerNavSections,
    ...(user?.role === UserRole.SELLER || user?.role === UserRole.ADMIN ? sellerNavSections : []),
    ...(user?.role === UserRole.EMPLOYEE ? employeeNavSections : []),
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DashboardSidebar sections={sections} onLogout={logout} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <DashboardTopbar />
        <main className="flex-1 overflow-y-auto p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
