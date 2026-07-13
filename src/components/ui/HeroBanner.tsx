import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Info, Star, Flame } from 'lucide-react';
import type { Movie } from '../../types';

export default function HeroBanner({ movie }: { movie: Movie }) {
  return (
    <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={movie.banner_url}
          alt={movie.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = movie.poster_url;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end pb-20 md:pb-32">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 bg-primary/20 border border-primary/30 rounded-full px-3 py-1 text-xs font-semibold text-primary">
                <Flame className="w-3.5 h-3.5" />
                Featured
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold text-accent">
                <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                {Number(movie.user_rating).toFixed(1)}
              </span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl text-white mb-4 tracking-wide leading-none">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-ink-700">
              <span>{movie.release_date?.substring(0, 4)}</span>
              <span className="w-1 h-1 rounded-full bg-ink-500" />
              <span>{movie.runtime} min</span>
              <span className="w-1 h-1 rounded-full bg-ink-500" />
              <span>{movie.language}</span>
              <span className="w-1 h-1 rounded-full bg-ink-500" />
              <span>{movie.director}</span>
            </div>

            <p className="text-base md:text-lg text-ink-600 mb-6 line-clamp-3 max-w-xl leading-relaxed">
              {movie.description}
            </p>

            <div className="flex items-center gap-3">
              <Link
                to={`/movie/${movie.id}`}
                className="flex items-center gap-2 bg-primary text-white font-semibold rounded-lg px-6 py-3 hover:bg-primary/90 active:scale-95 transition-all"
              >
                <Play className="w-5 h-5 fill-white" />
                Watch Trailer
              </Link>
              <Link
                to={`/movie/${movie.id}`}
                className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-accent font-semibold rounded-lg px-6 py-3 hover:bg-white/20 active:scale-95 transition-all"
              >
                <Info className="w-5 h-5" />
                More Info
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
