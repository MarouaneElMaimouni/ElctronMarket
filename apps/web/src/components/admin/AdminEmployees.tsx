import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Ban, CheckCircle } from 'lucide-react';
import { Button, Card, CardContent, Badge, Skeleton, Avatar, AvatarFallback, Modal, DialogContent, DialogHeader, DialogTitle, DialogDescription, Input, Label } from '@electron-marketplace/ui';
import { api } from '@/lib/api';

interface Employee {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  emailVerified: boolean;
  isBanned: boolean;
  createdAt: string;
  _count?: { products: number };
}

export function AdminEmployees() {
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-employees'],
    queryFn: async () => {
      const { data } = await api.get('/admin/employees');
      return data.data as Employee[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/admin/employees', formData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
      setShowCreate(false);
      setFormData({ email: '', password: '', firstName: '', lastName: '' });
    },
  });

  const toggleBanMutation = useMutation({
    mutationFn: async ({ userId, ban }: { userId: string; ban: boolean }) => {
      if (ban) await api.patch(`/admin/users/${userId}/ban`, { reason: 'Banni par administrateur' });
      else await api.patch(`/admin/users/${userId}/unban`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-employees'] }),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
      </div>
    );
  }

  const employees = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Employés</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" /> Ajouter un employé
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {!employees.length ? (
            <div className="flex flex-col items-center py-12 text-muted-foreground">
              <p>Aucun employé pour le moment.</p>
            </div>
          ) : (
            <div className="divide-y">
              {employees.map((employee: Employee) => (
                <div key={employee.id} className="flex items-center gap-4 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{employee.firstName} {employee.lastName}</p>
                    <p className="text-sm text-muted-foreground truncate">{employee.email}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{employee._count?.products ?? 0} produits</span>
                  </div>
                  <Badge variant={employee.isBanned ? 'destructive' : 'success'}>
                    {employee.isBanned ? 'Banni' : 'Actif'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={employee.isBanned ? 'text-success' : 'text-destructive'}
                    onClick={() => toggleBanMutation.mutate({ userId: employee.id, ban: !employee.isBanned })}
                  >
                    {employee.isBanned ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvel employé</DialogTitle>
            <DialogDescription>
              Créez un compte employé pour qu'il puisse ajouter des produits.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emp-firstName">Prénom</Label>
                <Input id="emp-firstName" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emp-lastName">Nom</Label>
                <Input id="emp-lastName" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="emp-email">Email</Label>
              <Input id="emp-email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emp-password">Mot de passe</Label>
              <Input id="emp-password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowCreate(false)}>Annuler</Button>
              <Button onClick={() => createMutation.mutate()} disabled={!formData.email || !formData.password || createMutation.isPending}>
                {createMutation.isPending ? 'Création...' : 'Créer'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Modal>
    </div>
  );
}
