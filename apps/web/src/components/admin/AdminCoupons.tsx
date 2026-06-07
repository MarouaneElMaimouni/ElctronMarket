import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@electron-marketplace/ui';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export function AdminCoupons() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: async () => {
      const { data } = await api.get('/admin/coupons');
      return data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon supprimé');
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Ajouter</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau coupon</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Code</Label>
                <Input placeholder="PROMO20" />
              </div>
              <div className="space-y-2">
                <Label>Réduction (%)</Label>
                <Input type="number" placeholder="20" />
              </div>
              <Button>Créer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data?.data?.map((coupon: { id: string; code: string; discountPercent: number; isActive: boolean; usedCount: number; maxUses: number }) => (
          <Card key={coupon.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-mono">{coupon.code}</CardTitle>
                <Badge variant={coupon.isActive ? 'success' : 'secondary'}>{coupon.isActive ? 'Actif' : 'Inactif'}</Badge>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Réduction: {coupon.discountPercent}%</p>
              <p>Utilisé: {coupon.usedCount}/{coupon.maxUses ?? '∞'}</p>
              <Button variant="ghost" size="sm" className="mt-2 text-destructive" onClick={() => deleteMutation.mutate(coupon.id)}>
                <Trash2 className="mr-1 h-3 w-3" /> Supprimer
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
