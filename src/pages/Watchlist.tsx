import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import type { Movie } from '../types';
import { fetchUserWatchlist } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/Skeletons';
import { EmptyAuth } from './Favorites';

export default function Watchlist() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchUserWatchlist(user.id)
      .then(setMovies)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <Bookmark className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-accent">Your Watchlist</h1>
          <p className="text-ink-600">Movies to watch later</p>
        </div>
      </div>

      {!user && !loading ? (
        <EmptyAuth message="Sign in to see your watchlist" />
      ) : loading ? (
        <MovieGridSkeleton count={6} />
      ) : movies.length === 0 ? (
        <div className="text-center py-16">
          <Bookmark className="w-16 h-16 text-ink-400 mx-auto mb-4" />
          <p className="text-ink-600 mb-4">Your watchlist is empty</p>
          <Link to="/movies" className="text-primary hover:text-primary/80">Browse movies to add to your watchlist</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </div>
  );
}
