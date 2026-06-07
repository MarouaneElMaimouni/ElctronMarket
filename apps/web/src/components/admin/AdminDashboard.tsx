import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@electron-marketplace/ui';
import { DollarSign, Users, ShoppingCart, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const COLORS = ['rgb(var(--primary))', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats');
      return data.data;
    },
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="sb-page-heading h-8 w-48 skeleton" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  const kpis = [
    { title: 'Revenu total', value: stats?.totalRevenue ?? 0, icon: DollarSign, prefix: '€', color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Utilisateurs', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Commandes', value: stats?.totalOrders ?? 0, icon: ShoppingCart, color: 'text-orange-600', bg: 'bg-orange-100' },
    { title: 'GMV', value: stats?.totalGMV ?? 0, icon: TrendingUp, prefix: '€', color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const revenueData = stats?.revenueOverTime ?? [];
  const orderStatusData = stats?.ordersByStatus ?? [];

  const revenueChart = {
    labels: revenueData.map((d: { date: string }) => d.date),
    datasets: [{
      label: 'Revenus',
      data: revenueData.map((d: { revenue: number }) => d.revenue),
      borderColor: 'rgb(var(--primary))',
      backgroundColor: 'rgb(var(--primary) / 0.1)',
      fill: true,
      tension: 0.3,
    }],
  };

  const pieChart = {
    labels: orderStatusData.map((d: { name: string }) => d.name),
    datasets: [{
      data: orderStatusData.map((d: { value: number }) => d.value),
      backgroundColor: COLORS,
    }],
  };

  return (
    <div className="space-y-6">
      <h1 className="sb-page-heading text-card-foreground text-3xl font-normal">Tableau de bord</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ title, value, icon: Icon, prefix }, index) => (
          <div key={title} className={`sb-card border-left-${['primary', 'success', 'info', 'warning'][index]} py-2 px-5`}>
            <div className="flex items-center gap-4">
              <div className="rounded-full p-3 bg-muted">
                <Icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-bold text-uppercase tracking-wider text-muted-foreground">{title}</p>
                <p className="h5 mb-0 font-bold text-card-foreground">{prefix}{typeof value === 'number' ? value.toLocaleString() : value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="sb-card">
          <div className="sb-card-header">
            <h6>Revenus</h6>
          </div>
          <div className="sb-card-body">
            <div className="h-72">
              <Line data={revenueChart} options={{ maintainAspectRatio: false, responsive: true }} />
            </div>
          </div>
        </div>

        <div className="sb-card">
          <div className="sb-card-header">
            <h6>Commandes par statut</h6>
          </div>
          <div className="sb-card-body">
            <div className="h-72">
              <Pie data={pieChart} options={{ maintainAspectRatio: false, responsive: true }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {orderStatusData.map((entry: { name: string; value: number }, index: number) => (
                <div key={entry.name} className="flex items-center gap-1 text-xs">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span>{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
