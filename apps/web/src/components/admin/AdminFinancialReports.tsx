import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { DollarSign, TrendingUp, TrendingDown, Percent } from 'lucide-react';
import { api } from '@/lib/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export function AdminFinancialReports() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-financial-reports'],
    queryFn: async () => {
      const response = await api.get('/admin/financial-reports');
      return response.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  const summaryCards = [
    { title: 'Chiffre d\'affaires', value: data?.totalRevenue ?? 0, icon: DollarSign, prefix: '€', color: 'text-green-600' },
    { title: 'Commissions', value: data?.totalCommission ?? 0, icon: TrendingUp, prefix: '€', color: 'text-blue-600' },
    { title: 'TVA collectée', value: data?.totalTax ?? 0, icon: Percent, prefix: '€', color: 'text-orange-600' },
  ];

  const monthlyData = data?.monthlyReports ?? [];

  const chartData = {
    labels: monthlyData.map((d: { month: string }) => d.month),
    datasets: [
      {
        label: 'Revenus',
        data: monthlyData.map((d: { revenue: number }) => d.revenue),
        backgroundColor: 'rgb(var(--primary))',
      },
      {
        label: 'Commissions',
        data: monthlyData.map((d: { commission: number }) => d.commission),
        backgroundColor: '#22c55e',
      },
    ],
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Rapports financiers</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map(({ title, value, icon: Icon, prefix, color }) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
              <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{prefix}{(value ?? 0).toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenus mensuels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <Bar
              data={chartData}
              options={{
                maintainAspectRatio: false,
                responsive: true,
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
