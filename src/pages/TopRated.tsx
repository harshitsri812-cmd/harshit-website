import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import type { Movie } from '../types';
import { fetchTopRated } from '../services/api';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/Skeletons';

export default function TopRated() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopRated(24)
      .then(setMovies)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <Star className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-accent">Top Rated Movies</h1>
          <p className="text-ink-600">The highest-rated films of all time</p>
        </div>
      </div>
      {loading ? (
        <MovieGridSkeleton count={12} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </div>
  );
}
