import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Scale } from 'lucide-react';
import { api } from '@/lib/api';

export function AdminDisputes() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-disputes'],
    queryFn: async () => {
      const { data } = await api.get('/admin/disputes');
      return data.data;
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}</div>;
  }

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Scale className="mb-2 h-12 w-12" />
        <p>Aucun litige en cours</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Litiges</h1>
      {data.map((dispute: { id: string; orderId: string; reason: string; status: string; createdAt: string }) => (
        <Card key={dispute.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Litige #{dispute.id.slice(0, 8)}</CardTitle>
              <Badge variant={dispute.status === 'OPEN' ? 'destructive' : 'secondary'}>{dispute.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <p><strong>Commande:</strong> {dispute.orderId}</p>
            <p><strong>Raison:</strong> {dispute.reason}</p>
            <p><strong>Date:</strong> {new Date(dispute.createdAt).toLocaleDateString('fr-FR')}</p>
            <div className="flex gap-2 pt-2">
              <Button size="sm">Résoudre</Button>
              <Button size="sm" variant="outline">Rejeter</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
