import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { DollarSign, ShoppingCart, TrendingUp, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { PriceDisplay } from '@electron-marketplace/ui';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export function SellerAnalytics() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['seller-analytics'],
    queryFn: async () => {
      const { data } = await api.get('/seller/analytics');
      return data.data;
    },
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  const kpis = [
    { title: 'Revenus', value: analytics?.totalRevenue ?? 0, icon: DollarSign, prefix: '€' },
    { title: 'Ventes', value: analytics?.totalSales ?? 0, icon: ShoppingCart },
    { title: 'Conversion', value: analytics?.conversionRate ?? 0, icon: TrendingUp, suffix: '%' },
    { title: 'Note moyenne', value: analytics?.averageRating ?? 0, icon: Star },
  ];

  const salesData = analytics?.salesOverTime ?? [];
  const topProducts = analytics?.topProducts ?? [];

  const salesChart = {
    labels: salesData.map((d: { date: string }) => d.date),
    datasets: [{
      label: 'Ventes',
      data: salesData.map((d: { sales: number }) => d.sales),
      borderColor: 'rgb(var(--primary))',
      backgroundColor: 'rgb(var(--primary) / 0.1)',
      fill: true,
      tension: 0.3,
    }],
  };

  const productsChart = {
    labels: topProducts.map((d: { name: string }) => d.name),
    datasets: [{
      label: 'Quantité vendue',
      data: topProducts.map((d: { quantity: number }) => d.quantity),
      backgroundColor: 'rgb(var(--primary))',
    }],
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytiques</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ title, value, icon: Icon, prefix, suffix }) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {prefix}{typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 1 }) : value}{suffix}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ventes au fil du temps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <Line data={salesChart} options={{ maintainAspectRatio: false, responsive: true }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Produits les plus vendus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <Bar data={productsChart} options={{ maintainAspectRatio: false, responsive: true, indexAxis: 'y' as const }} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
