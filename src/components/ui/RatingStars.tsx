import { Star } from 'lucide-react';

interface Props {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function RatingStars({ value, max = 10, size = 'md', showValue = true }: Props) {
  const sizes = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' };
  const percentage = (value / max) * 100;
  const stars = 5;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex relative">
        {[...Array(stars)].map((_, i) => (
          <Star key={i} className={`${sizes[size]} text-ink-400`} />
        ))}
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${percentage}%` }}>
          {[...Array(stars)].map((_, i) => (
            <Star key={i} className={`${sizes[size]} fill-primary text-primary`} />
          ))}
        </div>
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-accent">{value.toFixed(1)}</span>
      )}
    </div>
  );
}
