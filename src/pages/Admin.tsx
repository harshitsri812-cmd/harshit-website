import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Film, Users, Star, MessageSquare, Tags, Plus, Edit, Trash2,
  TrendingUp, Heart, Bookmark, BarChart3, X, Save,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import type { Movie, Genre } from '../types';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';

type Tab = 'dashboard' | 'movies' | 'genres' | 'users' | 'reviews';

export default function Admin() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [loading, setLoading] = useState(true);

  // Dashboard stats
  const [stats, setStats] = useState({ movies: 0, users: 0, reviews: 0, favorites: 0, watchlist: 0, ratings: 0 });
  const [topMovies, setTopMovies] = useState<{ title: string; count: number }[]>([]);
  const [genreDist, setGenreDist] = useState<{ name: string; count: number }[]>([]);

  // Movies management
  const [movies, setMovies] = useState<Movie[]>([]);
  const [movieModal, setMovieModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);

  // Genres management
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreModal, setGenreModal] = useState(false);
  const [genreName, setGenreName] = useState('');

  // Users
  const [users, setUsers] = useState<{ id: string; display_name: string; created_at: string; is_admin: boolean }[]>([]);

  // Reviews
  const [reviews, setReviews] = useState<{ id: string; content: string; rating: number; created_at: string; movie_title: string; user_name: string }[]>([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [moviesCount, usersCount, reviewsCount, favCount, watchCount, ratingsCount] = await Promise.all([
        supabase.from('movies').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('reviews').select('*', { count: 'exact', head: true }),
        supabase.from('favorites').select('*', { count: 'exact', head: true }),
        supabase.from('watchlist').select('*', { count: 'exact', head: true }),
        supabase.from('ratings').select('*', { count: 'exact', head: true }),
      ]);
      setStats({
        movies: moviesCount.count ?? 0,
        users: usersCount.count ?? 0,
        reviews: reviewsCount.count ?? 0,
        favorites: favCount.count ?? 0,
        watchlist: watchCount.count ?? 0,
        ratings: ratingsCount.count ?? 0,
      });

      // Top favorited movies
      const { data: topFav } = await supabase
        .from('favorites')
        .select('movie_id, movies(title)')
        .limit(100);
      const favCounts = new Map<string, { title: string; count: number }>();
      (topFav ?? []).forEach((f) => {
        const movies = f.movies as unknown as { title?: string }[] | null;
        const title = (Array.isArray(movies) ? movies[0]?.title : undefined) ?? 'Unknown';
        const existing = favCounts.get(f.movie_id) ?? { title, count: 0 };
        existing.count++;
        favCounts.set(f.movie_id, existing);
      });
      setTopMovies([...favCounts.values()].sort((a, b) => b.count - a.count).slice(0, 5));

      // Genre distribution
      const { data: mg } = await supabase.from('movie_genres').select('genre_id, genres(name)').limit(200);
      const gCounts = new Map<string, { name: string; count: number }>();
      (mg ?? []).forEach((m) => {
        const genres = m.genres as unknown as { name?: string }[] | null;
        const name = (Array.isArray(genres) ? genres[0]?.name : undefined) ?? 'Unknown';
        const existing = gCounts.get(m.genre_id) ?? { name, count: 0 };
        existing.count++;
        gCounts.set(m.genre_id, existing);
      });
      setGenreDist([...gCounts.values()].sort((a, b) => b.count - a.count).slice(0, 8));
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('movies').select('*').order('created_at', { ascending: false });
    if (error) { showToast('Failed to load movies', 'error'); return; }
    setMovies(data ?? []);
    setLoading(false);
  }, [showToast]);

  const loadGenres = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('genres').select('*').order('name');
    setGenres(data ?? []);
    setLoading(false);
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('id, display_name, created_at, is_admin').order('created_at', { ascending: false });
    setUsers(data ?? []);
    setLoading(false);
  }, []);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reviews')
      .select('id, content, rating, created_at, movie_id, user_id, movies(title), profile:profiles!reviews_user_id_fkey(display_name)')
      .order('created_at', { ascending: false })
      .limit(50);
    setReviews((data ?? []).map((r) => {
      const movies = r.movies as unknown as { title?: string }[] | null;
      const profile = r.profile as unknown as { display_name?: string } | null;
      return {
        id: r.id, content: r.content, rating: r.rating, created_at: r.created_at,
        movie_title: (Array.isArray(movies) ? movies[0]?.title : undefined) ?? 'Unknown',
        user_name: profile?.display_name ?? 'Unknown',
      };
    }));
    setLoading(false);
  }, []);

  useEffect(() => {
    if (tab === 'dashboard') loadDashboard();
    else if (tab === 'movies') loadMovies();
    else if (tab === 'genres') loadGenres();
    else if (tab === 'users') loadUsers();
    else if (tab === 'reviews') loadReviews();
  }, [tab, loadDashboard, loadMovies, loadGenres, loadUsers, loadReviews]);

  const deleteMovie = async (id: string) => {
    if (!confirm('Delete this movie? This cannot be undone.')) return;
    const { error } = await supabase.from('movies').delete().eq('id', id);
    if (error) { showToast('Failed to delete', 'error'); return; }
    setMovies((prev) => prev.filter((m) => m.id !== id));
    showToast('Movie deleted', 'success');
  };

  const deleteGenre = async (id: string) => {
    if (!confirm('Delete this genre?')) return;
    const { error } = await supabase.from('genres').delete().eq('id', id);
    if (error) { showToast('Failed to delete genre', 'error'); return; }
    setGenres((prev) => prev.filter((g) => g.id !== id));
    showToast('Genre deleted', 'success');
  };

  const addGenre = async () => {
    if (!genreName.trim()) return;
    const slug = genreName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const { error } = await supabase.from('genres').insert({ name: genreName.trim(), slug });
    if (error) { showToast(error.message, 'error'); return; }
    showToast('Genre added', 'success');
    setGenreName('');
    setGenreModal(false);
    loadGenres();
  };

  const deleteReview = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) { showToast('Failed to delete', 'error'); return; }
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast('Review deleted', 'success');
  };

  const toggleAdmin = async (id: string, current: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_admin: !current }).eq('id', id);
    if (error) { showToast('Failed to update', 'error'); return; }
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, is_admin: !current } : u));
    showToast('User updated', 'success');
  };

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'movies', label: 'Movies', icon: Film },
    { id: 'genres', label: 'Genres', icon: Tags },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  ];

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-accent flex items-center gap-2">
          <LayoutDashboard className="w-7 h-7 text-primary" />
          Admin Dashboard
        </h1>
        <p className="text-ink-600 text-sm mt-1">Manage your movie platform</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.id ? 'bg-primary text-white' : 'bg-white/5 text-ink-700 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Spinner size="lg" label="Loading..." />
      ) : (
        <>
          {/* Dashboard */}
          {tab === 'dashboard' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <StatCard icon={Film} label="Movies" value={stats.movies} color="text-primary" />
                <StatCard icon={Users} label="Users" value={stats.users} color="text-blue-400" />
                <StatCard icon={MessageSquare} label="Reviews" value={stats.reviews} color="text-green-400" />
                <StatCard icon={Heart} label="Favorites" value={stats.favorites} color="text-red-400" />
                <StatCard icon={Bookmark} label="Watchlist" value={stats.watchlist} color="text-yellow-400" />
                <StatCard icon={Star} label="Ratings" value={stats.ratings} color="text-purple-400" />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Top movies chart */}
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-semibold text-accent mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" /> Most Favorited
                  </h3>
                  {topMovies.length === 0 ? (
                    <p className="text-ink-600 text-sm">No data yet</p>
                  ) : (
                    <div className="space-y-3">
                      {topMovies.map((m, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-ink-700 truncate">{m.title}</span>
                            <span className="text-ink-500">{m.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-ink-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(m.count / topMovies[0].count) * 100}%` }}
                              transition={{ duration: 0.5 }}
                              className="h-full bg-primary rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Genre distribution */}
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-semibold text-accent mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" /> Genre Distribution
                  </h3>
                  {genreDist.length === 0 ? (
                    <p className="text-ink-600 text-sm">No data yet</p>
                  ) : (
                    <div className="space-y-3">
                      {genreDist.map((g, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-ink-700">{g.name}</span>
                            <span className="text-ink-500">{g.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-ink-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(g.count / genreDist[0].count) * 100}%` }}
                              transition={{ duration: 0.5 }}
                              className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Movies management */}
          {tab === 'movies' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between mb-4">
                <p className="text-sm text-ink-600">{movies.length} movies</p>
                <button
                  onClick={() => { setEditingMovie(null); setMovieModal(true); }}
                  className="btn-primary text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Movie
                </button>
              </div>
              <div className="overflow-x-auto glass-card rounded-2xl">
                <table className="w-full text-sm">
                  <thead className="border-b border-white/10">
                    <tr className="text-left text-ink-500">
                      <th className="p-3 font-medium">Title</th>
                      <th className="p-3 font-medium hidden md:table-cell">Rating</th>
                      <th className="p-3 font-medium hidden md:table-cell">Year</th>
                      <th className="p-3 font-medium hidden lg:table-cell">Language</th>
                      <th className="p-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movies.map((m) => (
                      <tr key={m.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <img src={m.poster_url} alt="" className="w-8 h-12 rounded object-cover" loading="lazy" />
                            <span className="text-accent font-medium truncate max-w-[200px]">{m.title}</span>
                          </div>
                        </td>
                        <td className="p-3 hidden md:table-cell text-ink-700">{Number(m.user_rating).toFixed(1)}</td>
                        <td className="p-3 hidden md:table-cell text-ink-700">{m.release_date?.substring(0, 4)}</td>
                        <td className="p-3 hidden lg:table-cell text-ink-700">{m.language}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => { setEditingMovie(m); setMovieModal(true); }} className="p-1.5 rounded text-ink-500 hover:text-primary">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => deleteMovie(m.id)} className="p-1.5 rounded text-ink-500 hover:text-red-500">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Genres management */}
          {tab === 'genres' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between mb-4">
                <p className="text-sm text-ink-600">{genres.length} genres</p>
                <button onClick={() => setGenreModal(true)} className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Genre
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {genres.map((g) => (
                  <div key={g.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                    <span className="text-accent font-medium">{g.name}</span>
                    <button onClick={() => deleteGenre(g.id)} className="text-ink-500 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Users */}
          {tab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-sm text-ink-600 mb-4">{users.length} users</p>
              <div className="overflow-x-auto glass-card rounded-2xl">
                <table className="w-full text-sm">
                  <thead className="border-b border-white/10">
                    <tr className="text-left text-ink-500">
                      <th className="p-3 font-medium">Name</th>
                      <th className="p-3 font-medium hidden md:table-cell">Joined</th>
                      <th className="p-3 font-medium">Role</th>
                      <th className="p-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="p-3 text-accent font-medium">{u.display_name}</td>
                        <td className="p-3 hidden md:table-cell text-ink-700">{new Date(u.created_at).toLocaleDateString()}</td>
                        <td className="p-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.is_admin ? 'bg-primary/20 text-primary' : 'bg-white/5 text-ink-600'}`}>
                            {u.is_admin ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => toggleAdmin(u.id, u.is_admin)}
                            className="text-xs text-ink-500 hover:text-primary"
                          >
                            {u.is_admin ? 'Remove admin' : 'Make admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Reviews */}
          {tab === 'reviews' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-sm text-ink-600 mb-4">{reviews.length} reviews</p>
              <div className="space-y-2">
                {reviews.map((r) => (
                  <div key={r.id} className="glass-card rounded-xl p-4 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-accent">{r.user_name}</span>
                        <span className="text-xs text-ink-500">on</span>
                        <span className="text-sm text-primary">{r.movie_title}</span>
                        <span className="flex items-center gap-0.5 text-xs text-ink-600">
                          <Star className="w-3 h-3 fill-primary text-primary" />{r.rating}
                        </span>
                      </div>
                      <p className="text-sm text-ink-600 line-clamp-2">{r.content}</p>
                      <p className="text-xs text-ink-500 mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => deleteReview(r.id)} className="text-ink-500 hover:text-red-500 flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* Movie modal */}
      <MovieModal
        open={movieModal}
        onClose={() => setMovieModal(false)}
        movie={editingMovie}
        onSaved={() => { setMovieModal(false); loadMovies(); }}
      />

      {/* Genre modal */}
      <Modal open={genreModal} onClose={() => setGenreModal(false)} title="Add Genre">
        <div className="space-y-4">
          <input
            type="text"
            value={genreName}
            onChange={(e) => setGenreName(e.target.value)}
            placeholder="Genre name (e.g. Action)"
            className="input-field"
            onKeyDown={(e) => e.key === 'Enter' && addGenre()}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setGenreModal(false)} className="btn-ghost text-sm">Cancel</button>
            <button onClick={addGenre} className="btn-primary text-sm flex items-center gap-2">
              <Save className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Film; label: string; value: number; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl p-4"
    >
      <Icon className={`w-5 h-5 ${color} mb-2`} />
      <p className="text-2xl font-bold text-accent">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </motion.div>
  );
}

function MovieModal({ open, onClose, movie, onSaved }: { open: boolean; onClose: () => void; movie: Movie | null; onSaved: () => void }) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', poster_url: '', banner_url: '', trailer_url: '',
    language: 'English', runtime: 0, release_date: '', director: '',
    cast_names: '', imdb_rating: 0, user_rating: 0, popularity: 0,
    country: '', production: '', status: 'Released', is_featured: false, is_trending: false,
  });

  useEffect(() => {
    if (movie) {
      setForm({
        title: movie.title, description: movie.description, poster_url: movie.poster_url,
        banner_url: movie.banner_url, trailer_url: movie.trailer_url ?? '',
        language: movie.language, runtime: movie.runtime,
        release_date: movie.release_date ?? '', director: movie.director,
        cast_names: movie.cast_names.join(', '), imdb_rating: movie.imdb_rating,
        user_rating: movie.user_rating, popularity: movie.popularity,
        country: movie.country, production: movie.production, status: movie.status,
        is_featured: movie.is_featured, is_trending: movie.is_trending,
      });
    } else {
      setForm({
        title: '', description: '', poster_url: '', banner_url: '', trailer_url: '',
        language: 'English', runtime: 0, release_date: '', director: '',
        cast_names: '', imdb_rating: 0, user_rating: 0, popularity: 0,
        country: '', production: '', status: 'Released', is_featured: false, is_trending: false,
      });
    }
  }, [movie, open]);

  const save = async () => {
    if (!form.title || !form.poster_url) { showToast('Title and poster URL required', 'error'); return; }
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description,
      poster_url: form.poster_url,
      banner_url: form.banner_url || form.poster_url,
      trailer_url: form.trailer_url || null,
      language: form.language,
      runtime: Number(form.runtime),
      release_date: form.release_date || null,
      director: form.director,
      cast_names: form.cast_names.split(',').map((s) => s.trim()).filter(Boolean),
      imdb_rating: Number(form.imdb_rating),
      user_rating: Number(form.user_rating),
      popularity: Number(form.popularity),
      country: form.country,
      production: form.production,
      status: form.status,
      is_featured: form.is_featured,
      is_trending: form.is_trending,
    };

    try {
      if (movie) {
        const { error } = await supabase.from('movies').update(payload).eq('id', movie.id);
        if (error) throw error;
        showToast('Movie updated', 'success');
      } else {
        const { error } = await supabase.from('movies').insert(payload);
        if (error) throw error;
        showToast('Movie added', 'success');
      }
      onSaved();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={movie ? 'Edit Movie' : 'Add Movie'} maxWidth="max-w-2xl">
      <div className="grid md:grid-cols-2 gap-3">
        <Input label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} full />
        <Input label="Poster URL" value={form.poster_url} onChange={(v) => setForm({ ...form, poster_url: v })} full />
        <Input label="Banner URL" value={form.banner_url} onChange={(v) => setForm({ ...form, banner_url: v })} full />
        <Input label="Trailer URL (YouTube embed)" value={form.trailer_url} onChange={(v) => setForm({ ...form, trailer_url: v })} full />
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-ink-700 mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field text-sm resize-none" />
        </div>
        <Input label="Director" value={form.director} onChange={(v) => setForm({ ...form, director: v })} />
        <Input label="Language" value={form.language} onChange={(v) => setForm({ ...form, language: v })} />
        <Input label="Runtime (min)" type="number" value={String(form.runtime)} onChange={(v) => setForm({ ...form, runtime: Number(v) })} />
        <Input label="Release Date" type="date" value={form.release_date} onChange={(v) => setForm({ ...form, release_date: v })} />
        <Input label="Cast (comma separated)" value={form.cast_names} onChange={(v) => setForm({ ...form, cast_names: v })} full />
        <Input label="IMDb Rating (0-10)" type="number" value={String(form.imdb_rating)} onChange={(v) => setForm({ ...form, imdb_rating: Number(v) })} />
        <Input label="User Rating (0-10)" type="number" value={String(form.user_rating)} onChange={(v) => setForm({ ...form, user_rating: Number(v) })} />
        <Input label="Popularity" type="number" value={String(form.popularity)} onChange={(v) => setForm({ ...form, popularity: Number(v) })} />
        <Input label="Country" value={form.country} onChange={(v) => setForm({ ...form, country: v })} />
        <Input label="Production" value={form.production} onChange={(v) => setForm({ ...form, production: v })} />
        <Input label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} />
        <div className="md:col-span-2 flex gap-4">
          <label className="flex items-center gap-2 text-sm text-ink-700 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 rounded text-primary" />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-700 cursor-pointer">
            <input type="checkbox" checked={form.is_trending} onChange={(e) => setForm({ ...form, is_trending: e.target.checked })} className="w-4 h-4 rounded text-primary" />
            Trending
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-white/10">
        <button onClick={onClose} className="btn-ghost text-sm flex items-center gap-2">
          <X className="w-4 h-4" /> Cancel
        </button>
        <button onClick={save} disabled={saving} className="btn-primary text-sm flex items-center gap-2">
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> {movie ? 'Update' : 'Add Movie'}</>}
        </button>
      </div>
    </Modal>
  );
}

function Input({ label, value, onChange, type = 'text', full = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; full?: boolean }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-medium text-ink-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field text-sm"
      />
    </div>
  );
}
