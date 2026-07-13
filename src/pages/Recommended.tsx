import { useState, useEffect } from 'react';
import { Sparkles, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types';
import { fetchRecommendationsForUser, fetchTopRated } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/Skeletons';

export default function Recommended() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (user) {
        const rec = await fetchRecommendationsForUser(user.id, 24);
        setMovies(rec.movies);
        setReason(rec.reason);
      } else {
        const top = await fetchTopRated(24);
        setMovies(top);
        setReason('Top Picks For You');
      }
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <Sparkles className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-accent">Recommended For You</h1>
          <p className="text-ink-600">{reason}</p>
        </div>
      </div>

      {!user && !loading && (
        <div className="glass-card rounded-xl p-6 mb-6 flex items-center justify-between gap-4">
          <p className="text-ink-600 text-sm">
            Sign in to get personalized recommendations based on your favorites and watch history.
          </p>
          <Link to="/login" className="btn-primary text-sm flex items-center gap-2 whitespace-nowrap">
            <LogIn className="w-4 h-4" /> Sign In
          </Link>
        </div>
      )}

      {loading ? (
        <MovieGridSkeleton count={12} />
      ) : movies.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-ink-600">No recommendations yet. Start by favoriting or watching some movies!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </div>
  );
}
