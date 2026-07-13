import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film } from 'lucide-react';
import type { Genre, Movie } from '../types';
import { fetchGenres, fetchMoviesByGenre } from '../services/api';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/Skeletons';

export default function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [genres, setGenres] = useState<Genre[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [activeGenre, setActiveGenre] = useState<Genre | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const gen = await fetchGenres();
      setGenres(gen);
      const slug = searchParams.get('genre');
      if (slug) {
        const g = gen.find((x) => x.slug === slug);
        if (g) {
          setActiveGenre(g);
          const m = await fetchMoviesByGenre(g.id, 24);
          setMovies(m);
        }
      }
      setLoading(false);
    })();
  }, [searchParams]);

  const selectGenre = async (g: Genre) => {
    setActiveGenre(g);
    setSearchParams({ genre: g.slug });
    setLoading(true);
    const m = await fetchMoviesByGenre(g.id, 24);
    setMovies(m);
    setLoading(false);
  };

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-accent mb-2">Categories</h1>
        <p className="text-ink-600">Explore movies by genre</p>
      </div>

      {/* Genre grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-10">
        {genres.map((g, i) => (
          <motion.button
            key={g.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => selectGenre(g)}
            className={`relative h-24 rounded-xl overflow-hidden border transition-all group ${
              activeGenre?.id === g.id ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5 hover:border-white/20'
            }`}
          >
            <div className="absolute inset-0 bg-red-glow opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex flex-col items-center justify-center h-full">
              <Film className={`w-6 h-6 mb-1 ${activeGenre?.id === g.id ? 'text-primary' : 'text-ink-600'}`} />
              <span className={`text-sm font-medium ${activeGenre?.id === g.id ? 'text-primary' : 'text-accent'}`}>{g.name}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Movies for selected genre */}
      {activeGenre && (
        <div>
          <h2 className="section-title mb-4">{activeGenre.name} Movies</h2>
          {loading ? (
            <MovieGridSkeleton count={12} />
          ) : movies.length === 0 ? (
            <p className="text-ink-600 text-center py-12">No movies in this category yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
            </div>
          )}
        </div>
      )}

      {!activeGenre && !loading && (
        <div className="text-center py-12">
          <Film className="w-16 h-16 text-ink-400 mx-auto mb-4" />
          <p className="text-ink-600">Select a genre above to browse movies</p>
        </div>
      )}
    </div>
  );
}
