import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { EmptyState } from '@electron-marketplace/ui';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { AddressForm } from '@/components/checkout/AddressForm';
import toast from 'react-hot-toast';
import type { AddressInput } from '@electron-marketplace/types';

export function AddressesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: addresses, isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get('/addresses');
      return data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (input: AddressInput & { id?: string }) => {
      if (input.id) {
        return api.patch(`/addresses/${input.id}`, input);
      }
      return api.post('/addresses', input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setOpen(false);
      setEditingId(null);
      toast.success('Adresse enregistrée');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/addresses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Adresse supprimée');
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mes adresses</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Modifier' : 'Nouvelle'} adresse</DialogTitle>
            </DialogHeader>
            <AddressForm onSubmit={(data) => saveMutation.mutate(data)} isLoading={saveMutation.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {!addresses?.length ? (
        <EmptyState icon={<MapPin className="h-12 w-12" />} title="Aucune adresse" description="Ajoutez une adresse de livraison." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr: AddressInput & { id: string; isDefault?: boolean }) => (
            <Card key={addr.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    {addr.label || 'Adresse'}
                    {addr.isDefault && <Badge variant="secondary">Par défaut</Badge>}
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(addr.id)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(addr.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>{addr.firstName} {addr.lastName}</p>
                <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                <p>{addr.postalCode} {addr.city}</p>
                <p>{addr.country}</p>
                <p className="mt-1">{addr.phone}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
