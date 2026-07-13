import { Link } from 'react-router-dom';
import type { Genre } from '../../types';

export default function GenreBadge({ genre, size = 'md' }: { genre: Genre; size?: 'sm' | 'md' }) {
  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
  };
  return (
    <Link
      to={`/categories?genre=${genre.slug}`}
      className={`inline-block rounded-full bg-white/10 border border-white/10 ${sizes[size]} text-accent font-medium hover:bg-primary hover:border-primary transition-colors`}
    >
      {genre.name}
    </Link>
  );
}
