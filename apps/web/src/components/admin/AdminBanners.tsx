import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Plus, Pencil, Eye } from 'lucide-react';
import { api } from '@/lib/api';

export function AdminBanners() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const { data } = await api.get('/admin/banners');
      return data.data;
    },
  });

  if (isLoading) {
    return <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bannières</h1>
        <Button><Plus className="mr-2 h-4 w-4" /> Ajouter</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {data?.map((banner: { id: string; title: string; imageUrl: string; isActive: boolean; href: string }) => (
          <Card key={banner.id} className="overflow-hidden">
            <div className="h-32 bg-muted">
              <img src={banner.imageUrl} alt={banner.title} className="h-full w-full object-cover" />
            </div>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{banner.title}</p>
                <Badge variant={banner.isActive ? 'success' : 'secondary'}>{banner.isActive ? 'Actif' : 'Inactif'}</Badge>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
