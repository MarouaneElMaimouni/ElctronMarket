import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { ReviewCard } from './ReviewCard';
import { ReviewForm } from './ReviewForm';
import { useAuth } from '@/hooks/useAuth';
import type { ReviewData } from '@electron-marketplace/types';

interface ReviewListProps {
  productId: string;
}

export function ReviewList({ productId }: ReviewListProps) {
  const { isAuthenticated } = useAuth();
  const [showForm, setShowForm] = useState(false);

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ReviewData[] }>(`/reviews/product/${productId}`);
      return data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isAuthenticated && (
        <div>
          {showForm ? (
            <ReviewForm productId={productId} orderId="" />
          ) : (
            <Button onClick={() => setShowForm(true)}>Donner mon avis</Button>
          )}
        </div>
      )}

      {reviews?.length ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Aucun avis pour le moment.</p>
      )}
    </div>
  );
}
