import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@electron-marketplace/ui';
import { Button } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { Textarea } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { timeAgo } from '@electron-marketplace/utils';
import toast from 'react-hot-toast';
import type { ReviewData } from '@electron-marketplace/types';

export function SellerReviews() {
  const queryClient = useQueryClient();
  const [responses, setResponses] = useState<Record<string, string>>({});

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['seller-reviews'],
    queryFn: async () => {
      const { data } = await api.get('/seller/reviews');
      return data.data;
    },
  });

  const respondMutation = useMutation({
    mutationFn: async ({ reviewId, response }: { reviewId: string; response: string }) => {
      await api.post(`/reviews/${reviewId}/respond`, { response });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-reviews'] });
      toast.success('Réponse envoyée');
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}</div>;
  }

  if (!reviews?.length) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Aucun avis pour le moment.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Avis clients</h1>
      {reviews.map((review: ReviewData) => (
        <Card key={review.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-muted" />
                <div>
                  <p className="text-sm font-medium">{review.user.firstName} {review.user.lastName}</p>
                  <RatingStars rating={review.rating} size="sm" />
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {review.title && <p className="font-medium">{review.title}</p>}
            <p className="text-sm">{review.comment}</p>

            {review.sellerResponse ? (
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xs font-medium text-muted-foreground">Votre réponse</p>
                <p className="text-sm">{review.sellerResponse}</p>
              </div>
            ) : (
              <div className="flex gap-2">
                <Textarea
                  placeholder="Répondre à cet avis..."
                  value={responses[review.id] ?? ''}
                  onChange={(e) => setResponses((prev) => ({ ...prev, [review.id]: e.target.value }))}
                  className="min-h-[60px] text-sm"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (responses[review.id]) {
                      respondMutation.mutate({ reviewId: review.id, response: responses[review.id] });
                    }
                  }}
                >
                  Répondre
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
