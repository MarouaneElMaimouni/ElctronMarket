import { RatingStars } from '@electron-marketplace/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@electron-marketplace/ui';
import { timeAgo } from '@electron-marketplace/utils';
import { ReviewVote } from './ReviewVote';
import type { ReviewData } from '@electron-marketplace/types';

interface ReviewCardProps {
  review: ReviewData;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const initials = [review.user.firstName, review.user.lastName].filter(Boolean).map((n) => n?.charAt(0)).join('').toUpperCase() || 'U';

  return (
    <div className="space-y-3 border-b pb-4 last:border-b-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={review.user.avatarUrl ?? undefined} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{review.user.firstName} {review.user.lastName}</p>
            <p className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</p>
          </div>
        </div>
        <RatingStars rating={review.rating} size="sm" />
      </div>

      {review.title && <p className="text-sm font-medium">{review.title}</p>}
      <p className="text-sm text-muted-foreground">{review.comment}</p>

      {review.images && review.images.length > 0 && (
        <div className="flex gap-2">
          {review.images.map((img, i) => (
            <img key={i} src={img} alt="" className="h-16 w-16 rounded-md object-cover" />
          ))}
        </div>
      )}

      <ReviewVote reviewId={review.id} helpfulYes={review.helpfulYes} helpfulNo={review.helpfulNo} />

      {review.sellerResponse && (
        <div className="ml-6 rounded-lg bg-muted p-3">
          <p className="text-xs font-medium text-muted-foreground">Réponse du vendeur</p>
          <p className="text-sm">{review.sellerResponse}</p>
        </div>
      )}
    </div>
  );
}
