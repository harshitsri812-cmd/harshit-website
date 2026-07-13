import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, TrendingUp, Star, Clock, Sparkles, Film, ArrowRight } from 'lucide-react';
import type { Movie, Genre } from '../types';
import {
  fetchFeaturedMovie, fetchTrending, fetchPopular, fetchTopRated,
  fetchLatest, fetchGenres, fetchMoviesByGenre, fetchRecommendationsForUser,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import HeroBanner from '../components/ui/HeroBanner';
import Carousel from '../components/ui/Carousel';
import { HeroSkeleton, CarouselSkeleton } from '../components/ui/Skeletons';
import GenreBadge from '../components/ui/GenreBadge';

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState<Movie | null>(null);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [popular, setPopular] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [latest, setLatest] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreMovies, setGenreMovies] = useState<{ genre: Genre; movies: Movie[] }[]>([]);
  const [recommended, setRecommended] = useState<{ movies: Movie[]; reason: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [f, tr, p, top, lat, gen] = await Promise.all([
          fetchFeaturedMovie(),
          fetchTrending(12),
          fetchPopular(12),
          fetchTopRated(12),
          fetchLatest(12),
          fetchGenres(),
        ]);
        setFeatured(f);
        setTrending(tr);
        setPopular(p);
        setTopRated(top);
        setLatest(lat);
        setGenres(gen);

        // Load a few genre sections
        const topGenres = gen.slice(0, 3);
        const genreData = await Promise.all(
          topGenres.map(async (g) => ({ genre: g, movies: await fetchMoviesByGenre(g.id, 10) }))
        );
        setGenreMovies(genreData);

        if (user) {
          const rec = await fetchRecommendationsForUser(user.id, 12);
          setRecommended(rec);
        }
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (loading) {
    return (
      <div className="pt-16">
        <HeroSkeleton />
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-8">
          <CarouselSkeleton />
          <CarouselSkeleton />
          <CarouselSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16">
      {featured && <HeroBanner movie={featured} />}

      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-10">
        {/* Recommended for You (only if logged in) */}
        {recommended && recommended.movies.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Carousel
              title={recommended.reason}
              movies={recommended.movies}
              icon={<Sparkles className="w-6 h-6 text-primary" />}
            />
          </motion.div>
        )}

        <Carousel
          title="Trending Now"
          movies={trending}
          icon={<Flame className="w-6 h-6 text-primary" />}
        />

        <Carousel
          title="Popular Movies"
          movies={popular}
          icon={<TrendingUp className="w-6 h-6 text-primary" />}
        />

        {/* Categories grid */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <Film className="w-6 h-6 text-primary" />
              Browse by Category
            </h2>
            <Link to="/categories" className="text-sm text-primary hover:text-primary/80 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <GenreBadge key={g.id} genre={g} />
            ))}
          </div>
        </section>

        <Carousel
          title="Top Rated"
          movies={topRated}
          icon={<Star className="w-6 h-6 text-primary" />}
        />

        <Carousel
          title="Latest Releases"
          movies={latest}
          icon={<Clock className="w-6 h-6 text-primary" />}
        />

        {/* Genre sections */}
        {genreMovies.map(({ genre, movies }) => (
          movies.length > 0 && (
            <Carousel
              key={genre.id}
              title={genre.name}
              movies={movies}
              icon={<Film className="w-6 h-6 text-primary" />}
            />
          )
        ))}
      </div>
    </div>
  );
}
