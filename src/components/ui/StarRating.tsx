import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: number;
  showValue?: boolean;
  reviewCount?: number;
  className?: string;
}

export function StarRating({ rating, size = 16, showValue = false, reviewCount, className = '' }: StarRatingProps) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.25 && rating - full < 0.75;
  const rounded = rating - full >= 0.75 ? full + 1 : full;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < rounded;
          const half = i === rounded && hasHalf;
          return (
            <Star
              key={i}
              size={size}
              className={
                filled
                  ? 'fill-brand-400 text-brand-400'
                  : half
                    ? 'fill-brand-200 text-brand-300'
                    : 'fill-ink-100 text-ink-200'
              }
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-ink-700">
          {rating.toFixed(1)}
          {reviewCount !== undefined && (
            <span className="font-normal text-ink-400"> ({reviewCount})</span>
          )}
        </span>
      )}
    </div>
  );
}
