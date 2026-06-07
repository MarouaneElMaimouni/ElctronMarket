import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { Label } from '@electron-marketplace/ui';
import { Textarea } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import type { CreateReviewInput } from '@electron-marketplace/types';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(10, 'Minimum 10 caractères'),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  productId: string;
  orderId: string;
}

export function ReviewForm({ productId, orderId }: ReviewFormProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0 },
  });

  const mutation = useMutation({
    mutationFn: async (input: CreateReviewInput) => {
      const { data } = await api.post('/reviews', input);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      toast.success('Avis publié');
    },
  });

  const onSubmit = (data: ReviewFormData) => {
    mutation.mutate({ ...data, productId, orderId });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border p-6">
      <h3 className="font-semibold">Donner mon avis</h3>

      <div className="space-y-2">
        <Label>Note</Label>
        <RatingStars rating={rating} onChange={setRating} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Titre (optionnel)</Label>
        <Input id="title" placeholder="Titre de votre avis" {...register('title')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Commentaire</Label>
        <Textarea id="comment" placeholder="Partagez votre expérience..." className="min-h-[100px]" {...register('comment')} />
        {errors.comment && <p className="text-xs text-destructive">{errors.comment.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting || rating === 0}>
        Publier
      </Button>
    </form>
  );
}
