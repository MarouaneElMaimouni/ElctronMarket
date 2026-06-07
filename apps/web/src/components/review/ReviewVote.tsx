import { useMutation } from '@tanstack/react-query';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { api } from '@/lib/api';

interface ReviewVoteProps {
  reviewId: string;
  helpfulYes: number;
  helpfulNo: number;
}

export function ReviewVote({ reviewId, helpfulYes, helpfulNo }: ReviewVoteProps) {
  const voteMutation = useMutation({
    mutationFn: async (vote: 'yes' | 'no') => {
      await api.post(`/reviews/${reviewId}/vote`, { vote });
    },
  });

  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <span>Cet avis vous a-t-il été utile ?</span>
      <Button variant="ghost" size="sm" className="gap-1 h-7" onClick={() => voteMutation.mutate('yes')}>
        <ThumbsUp className="h-3.5 w-3.5" /> {helpfulYes}
      </Button>
      <Button variant="ghost" size="sm" className="gap-1 h-7" onClick={() => voteMutation.mutate('no')}>
        <ThumbsDown className="h-3.5 w-3.5" /> {helpfulNo}
      </Button>
    </div>
  );
}
