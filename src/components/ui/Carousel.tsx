import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Movie } from '../../types';
import MovieCard from './MovieCard';

interface Props {
  movies: Movie[];
  title: string;
  icon?: React.ReactNode;
}

export default function Carousel({ movies, title, icon }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (movies.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="section-title flex items-center gap-2">
          {icon}
          {title}
        </h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-ink-700 hover:bg-primary hover:text-white hover:border-primary transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-ink-700 hover:bg-primary hover:text-white hover:border-primary transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto hide-scrollbar scroll-smooth pb-2"
      >
        {movies.map((movie, i) => (
          <div key={movie.id} className="min-w-[140px] xs:min-w-[150px] sm:min-w-[170px] md:min-w-[180px] lg:min-w-[190px] flex-shrink-0">
            <MovieCard movie={movie} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}
