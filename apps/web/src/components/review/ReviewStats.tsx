import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import type { ReviewStats as ReviewStatsType } from '@electron-marketplace/types';

interface ReviewStatsProps {
  productId: string;
}

export function ReviewStats({ productId }: ReviewStatsProps) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['review-stats', productId],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ReviewStatsType }>(`/reviews/product/${productId}/stats`);
      return data.data;
    },
  });

  if (isLoading) {
    return <Skeleton className="h-32 rounded-lg" />;
  }

  if (!stats) return null;

  const maxCount = Math.max(...Object.values(stats.distribution), 1);

  return (
    <Card>
      <CardContent className="flex gap-8 p-6">
        <div className="flex flex-col items-center justify-center">
          <span className="text-4xl font-bold">{stats.averageRating.toFixed(1)}</span>
          <RatingStars rating={stats.averageRating} />
          <span className="text-sm text-muted-foreground">{stats.totalReviews} avis</span>
        </div>

        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats.distribution[star] ?? 0;
            const percent = maxCount > 0 ? (count / maxCount) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="w-8 text-muted-foreground">{star}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                </div>
                <span className="w-8 text-right text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
