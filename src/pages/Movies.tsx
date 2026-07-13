import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Film } from 'lucide-react';
import type { Movie, Genre, SortOption } from '../types';
import { fetchFilteredMovies, fetchGenres, fetchLanguages, fetchYears } from '../services/api';
import MovieCard from '../components/ui/MovieCard';
import Pagination from '../components/ui/Pagination';
import { MovieGridSkeleton } from '../components/ui/Skeletons';
import SearchBar from '../components/ui/SearchBar';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'rating', label: 'Rating' },
  { value: 'release_date', label: 'Release Date' },
  { value: 'title', label: 'Alphabetical' },
];

const PER_PAGE = 12;

export default function Movies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [total, setTotal] = useState(0);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [years, setYears] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('q') ?? '',
    genre: '',
    language: '',
    year: '',
    minRating: '',
    sort: 'popularity' as SortOption,
    page: 1,
  });

  useEffect(() => {
    fetchGenres().then(setGenres).catch(() => {});
    fetchLanguages().then(setLanguages).catch(() => {});
    fetchYears().then(setYears).catch(() => {});
  }, []);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    try {
      const { movies: m, total: t } = await fetchFilteredMovies({
        ...filters,
        search: filters.search || undefined,
        perPage: PER_PAGE,
      });
      setMovies(m);
      setTotal(t);
    } catch (err) {
      console.error('Movies load error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    if (q !== filters.search) {
      setFilters((f) => ({ ...f, search: q, page: 1 }));
    }
  }, [searchParams]);

  const updateFilter = (key: string, value: string) => {
    setFilters((f) => ({ ...f, [key]: value, page: 1 }));
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  const clearFilters = () => {
    setFilters({ search: '', genre: '', language: '', year: '', minRating: '', sort: 'popularity', page: 1 });
    setSearchParams({});
  };

  const hasActiveFilters = filters.genre || filters.language || filters.year || filters.minRating || filters.search;

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-accent mb-2">All Movies</h1>
        <p className="text-ink-600">Discover {total} movies in our catalog</p>
      </div>

      {/* Search bar */}
      <div className="mb-6 max-w-2xl">
        <SearchBar />
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside className={`fixed lg:sticky top-20 lg:top-20 left-0 z-40 h-[calc(100vh-5rem)] lg:h-auto w-72 lg:w-64 flex-shrink-0 glass-card rounded-xl p-5 overflow-y-auto transition-transform ${
          showFilters ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-accent flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </h2>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-primary hover:text-primary/80">Clear all</button>
              )}
              <button onClick={() => setShowFilters(false)} className="lg:hidden text-ink-500">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <FilterGroup label="Genre">
              <select value={filters.genre} onChange={(e) => updateFilter('genre', e.target.value)} className="input-field text-sm">
                <option value="">All genres</option>
                {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </FilterGroup>

            <FilterGroup label="Language">
              <select value={filters.language} onChange={(e) => updateFilter('language', e.target.value)} className="input-field text-sm">
                <option value="">All languages</option>
                {languages.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </FilterGroup>

            <FilterGroup label="Release Year">
              <select value={filters.year} onChange={(e) => updateFilter('year', e.target.value)} className="input-field text-sm">
                <option value="">All years</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </FilterGroup>

            <FilterGroup label="Minimum Rating">
              <select value={filters.minRating} onChange={(e) => updateFilter('minRating', e.target.value)} className="input-field text-sm">
                <option value="">Any rating</option>
                <option value="7">7+ ★</option>
                <option value="8">8+ ★</option>
                <option value="9">9+ ★</option>
              </select>
            </FilterGroup>

            <FilterGroup label="Sort By">
              <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)} className="input-field text-sm">
                {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FilterGroup>
          </div>
        </aside>

        {/* Mobile filter overlay */}
        {showFilters && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setShowFilters(false)} />}

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setShowFilters(true)} className="lg:hidden btn-ghost text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
            <p className="text-sm text-ink-600 hidden lg:block">
              Showing {movies.length} of {total} movies
            </p>
          </div>

          {loading ? (
            <MovieGridSkeleton count={12} />
          ) : movies.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {movies.map((m, i) => (
                  <MovieCard key={m.id} movie={m} index={i} />
                ))}
              </div>
              <Pagination page={filters.page} totalPages={totalPages} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-ink-700 mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Film className="w-16 h-16 text-ink-400 mb-4" />
      <h3 className="text-xl font-semibold text-accent mb-2">No movies found</h3>
      <p className="text-ink-600">Try adjusting your filters or search query</p>
    </div>
  );
}
