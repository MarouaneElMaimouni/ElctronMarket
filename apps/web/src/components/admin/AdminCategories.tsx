import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@electron-marketplace/ui';
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import type { CategoryData } from '@electron-marketplace/types';

export function AdminCategories() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryData | null>(null);
  const [name, setName] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data } = await api.get('/admin/categories');
      return data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (cat: { id?: string; name: string; parentId?: string }) => {
      if (cat.id) {
        return api.patch(`/admin/categories/${cat.id}`, cat);
      }
      return api.post('/admin/categories', cat);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setOpen(false);
      setEditing(null);
      setName('');
      toast.success('Catégorie enregistrée');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Catégorie supprimée');
    },
  });

  const parentCategories = categories?.filter((c: CategoryData) => !c.parentId) ?? [];

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Catégories</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditing(null); setName(''); }}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? 'Modifier' : 'Nouvelle'} catégorie</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Nom de la catégorie" value={name} onChange={(e) => setName(e.target.value)} />
              <Button onClick={() => saveMutation.mutate({ id: editing?.id, name })}>Enregistrer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {parentCategories.map((cat: CategoryData) => (
          <Card key={cat.id}>
            <CardContent className="flex items-center gap-3 p-3">
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
              <span className="flex-1 font-medium">{cat.name}</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditing(cat); setName(cat.name); setOpen(true); }}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(cat.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
