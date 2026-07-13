import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Bookmark } from 'lucide-react';
import type { Movie } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { toggleFavorite, toggleWatchlist } from '../../services/api';

interface Props {
  movie: Movie;
  index?: number;
}

export default function MovieCard({ movie, index = 0 }: Props) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Sign in to save favorites', 'info');
      navigate('/login');
      return;
    }
    try {
      const added = await toggleFavorite(movie.id, user.id);
      showToast(added ? 'Added to favorites' : 'Removed from favorites', added ? 'success' : 'info');
    } catch {
      showToast('Failed to update favorites', 'error');
    }
  };

  const handleWatch = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Sign in to use watchlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const added = await toggleWatchlist(movie.id, user.id);
      showToast(added ? 'Added to watchlist' : 'Removed from watchlist', added ? 'success' : 'info');
    } catch {
      showToast('Failed to update watchlist', 'error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3) }}
      whileHover={{ y: -6 }}
      className="group relative"
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-ink-100 border border-white/5 transition-all duration-300 group-hover:border-primary/40 group-hover:shadow-2xl group-hover:shadow-primary/10">
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://placehold.co/400x600/141414/666?text=${encodeURIComponent(movie.title)}`;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

          {/* Rating badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-md px-2 py-1 text-xs font-semibold">
            <Star className="w-3 h-3 fill-primary text-primary" />
            <span>{Number(movie.user_rating).toFixed(1)}</span>
          </div>

          {/* Action buttons */}
          <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleFav}
              className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-sm flex items-center justify-center hover:bg-primary transition-colors"
              title="Add to favorites"
            >
              <Heart className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={handleWatch}
              className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-sm flex items-center justify-center hover:bg-primary transition-colors"
              title="Add to watchlist"
            >
              <Bookmark className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="font-semibold text-sm text-white line-clamp-2 leading-tight">{movie.title}</h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-ink-600">
              <span>{movie.release_date?.substring(0, 4) ?? 'N/A'}</span>
              <span className="w-1 h-1 rounded-full bg-ink-500" />
              <span className="truncate">{movie.language}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function Heart({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
