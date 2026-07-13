import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Calendar, Heart, Bookmark, Clock, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserFavorites, fetchUserWatchlist, fetchRecentlyViewed } from '../services/api';
import type { Movie } from '../types';
import MovieCard from '../components/ui/MovieCard';
import { EmptyAuth } from './Favorites';

export default function Profile() {
  const { user, profile } = useAuth();
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [recent, setRecent] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    Promise.all([
      fetchUserFavorites(user.id),
      fetchUserWatchlist(user.id),
      fetchRecentlyViewed(user.id, 6),
    ])
      .then(([f, w, r]) => { setFavorites(f); setWatchlist(w); setRecent(r); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user && !loading) return <EmptyAuth message="Sign in to view your profile" />;

  const stats = [
    { label: 'Favorites', value: favorites.length, icon: Heart },
    { label: 'Watchlist', value: watchlist.length, icon: Bookmark },
    { label: 'Recently Viewed', value: recent.length, icon: Clock },
  ];

  return (
    <div className="pt-20 pb-12 max-w-[1600px] mx-auto px-4 lg:px-8">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6 md:p-8 mb-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-24 h-24 rounded-full object-cover border-4 border-primary/20" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-3xl font-bold text-white">
              {profile?.display_name?.charAt(0).toUpperCase() ?? 'U'}
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-accent">{profile?.display_name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-ink-600">
              <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {user?.email}</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Joined {new Date(profile?.created_at ?? '').toLocaleDateString()}</span>
              {profile?.is_admin && <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-full text-xs font-semibold">Admin</span>}
            </div>
            {profile?.bio && <p className="text-ink-600 mt-3 max-w-lg">{profile.bio}</p>}
          </div>
          <Link to="/settings" className="btn-ghost text-sm flex items-center gap-2">
            <Settings className="w-4 h-4" /> Edit Profile
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="text-center">
                <Icon className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-2xl font-bold text-accent">{s.value}</p>
                <p className="text-xs text-ink-500">{s.label}</p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Recently viewed */}
      {recent.length > 0 && (
        <section className="mb-10">
          <h2 className="section-title mb-4">Recently Viewed</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recent.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </div>
        </section>
      )}

      {/* Favorites preview */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2"><Heart className="w-5 h-5 text-primary" /> Favorites</h2>
          {favorites.length > 6 && <Link to="/favorites" className="text-sm text-primary">View all</Link>}
        </div>
        {favorites.length === 0 ? (
          <p className="text-ink-600 text-sm">No favorites yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {favorites.slice(0, 6).map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </div>
        )}
      </section>

      {/* Watchlist preview */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2"><Bookmark className="w-5 h-5 text-primary" /> Watchlist</h2>
          {watchlist.length > 6 && <Link to="/watchlist" className="text-sm text-primary">View all</Link>}
        </div>
        {watchlist.length === 0 ? (
          <p className="text-ink-600 text-sm">Watchlist is empty.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {watchlist.slice(0, 6).map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}
