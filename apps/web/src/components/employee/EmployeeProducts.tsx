import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button, Card, CardContent, Badge, Skeleton, PriceDisplay } from '@electron-marketplace/ui';
import { Modal, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { ProductStatus } from '@electron-marketplace/types';
import type { ProductData } from '@electron-marketplace/types';

export function EmployeeProducts() {
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['employee-products', page],
    queryFn: async () => {
      const { data } = await api.get('/employee/products', { params: { page, limit: 10 } });
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId: string) => {
      await api.delete(`/employee/products/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-products'] });
      setDeleteTarget(null);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
      </div>
    );
  }

  const products: ProductData[] = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mes produits</h1>
        <Link to="/employee/products/new" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 text-sm font-medium">
          <Plus className="mr-2 h-4 w-4" /> Ajouter
        </Link>
      </div>

      {!products.length ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <p className="text-muted-foreground">Vous n'avez pas encore de produits.</p>
            <Link to="/employee/products/new" className="mt-4 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 text-sm font-medium">
              Ajouter un produit
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {products.map((product: ProductData) => (
            <Card key={product.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-muted">
                  <img src={product.images[0]?.url ?? '/placeholder.png'} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{product.title}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <PriceDisplay price={product.price} size="sm" />
                    <span>Stock: {product.stock}</span>
                    <span>Vendu: {product.totalSold}</span>
                  </div>
                </div>
                <Badge variant={product.status === ProductStatus.ACTIVE ? 'success' : 'secondary'}>
                  {product.status === ProductStatus.ACTIVE ? 'Actif' : product.status}
                </Badge>
                <div className="flex gap-1">
                  <Link to={`/employee/products/${product.id}/edit`} className="inline-flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground h-9 w-9">
                    <Edit className="h-4 w-4" />
                  </Link>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(product.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer le produit</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Annuler</Button>
            <Button variant="destructive" onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget)} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? <span className="flex items-center gap-2">Suppression...</span> : 'Supprimer'}
            </Button>
          </div>
        </DialogContent>
      </Modal>
    </div>
  );
}
