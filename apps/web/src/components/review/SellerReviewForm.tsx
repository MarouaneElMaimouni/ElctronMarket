import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@electron-marketplace/ui';
import { Textarea } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

const responseSchema = z.object({ response: z.string().min(1, 'Réponse requise') });
type ResponseFormData = z.infer<typeof responseSchema>;

interface SellerReviewFormProps {
  reviewId: string;
  existingResponse?: string | null;
}

export function SellerReviewForm({ reviewId, existingResponse }: SellerReviewFormProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<ResponseFormData>({
    resolver: zodResolver(responseSchema),
    defaultValues: { response: existingResponse ?? '' },
  });

  const onSubmit = async (data: ResponseFormData) => {
    try {
      await api.post(`/reviews/${reviewId}/respond`, data);
      queryClient.invalidateQueries({ queryKey: ['seller-reviews'] });
      toast.success('Réponse envoyée');
    } catch {
      toast.error('Erreur');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
      <Textarea {...register('response')} className="min-h-[60px]" placeholder="Répondre à cet avis..." />
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {existingResponse ? 'Modifier' : 'Répondre'}
      </Button>
    </form>
  );
}
