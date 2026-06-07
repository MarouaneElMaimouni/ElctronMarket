import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Avatar, AvatarFallback } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { UserRole } from '@electron-marketplace/types';
import type { UserProfile } from '@electron-marketplace/types';

const roleColors: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  [UserRole.ADMIN]: 'destructive',
  [UserRole.MODERATOR]: 'warning',
  [UserRole.SELLER]: 'info',
  [UserRole.EMPLOYEE]: 'info',
  [UserRole.BUYER]: 'secondary',
};

export function AdminUsers() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', { params: { limit: 1000 } });
      return data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Utilisateurs</h1>
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {data?.data?.map((user: UserProfile) => (
              <div key={user.id} className="flex items-center gap-4 p-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{user.firstName?.charAt(0)}{user.lastName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.firstName} {user.lastName}</p>
                  <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={roleColors[user.role]}>{user.role}</Badge>
                  {user.emailVerified ? (
                    <Badge variant="success">Vérifié</Badge>
                  ) : (
                    <Badge variant="secondary">Non vérifié</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
