import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { ScrollArea } from '@electron-marketplace/ui';
import { api } from '@/lib/api';

export function AdminLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-logs'],
    queryFn: async () => {
      const { data } = await api.get('/admin/logs');
      return data.data;
    },
    refetchInterval: 10000,
  });

  if (isLoading) {
    return <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-6 w-full rounded" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Logs système</h1>
      <Card>
        <ScrollArea className="h-[600px]">
          <CardContent className="p-0">
            <div className="font-mono text-xs">
              {data?.map((log: { id: string; level: string; message: string; createdAt: string }, i: number) => (
                <div key={log.id} className={`flex items-start gap-3 border-b px-4 py-1.5 ${i % 2 === 0 ? 'bg-muted/30' : ''}`}>
                  <Badge variant={log.level === 'ERROR' ? 'destructive' : log.level === 'WARN' ? 'warning' : 'secondary'} className="shrink-0 text-[10px]">
                    {log.level}
                  </Badge>
                  <span className="flex-1">{log.message}</span>
                  <span className="shrink-0 text-muted-foreground">{new Date(log.createdAt).toLocaleTimeString('fr-FR')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
