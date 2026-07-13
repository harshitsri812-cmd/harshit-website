import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play, Star, Heart, Bookmark, Share2, Download, Clock, Calendar,
  Globe, Film, User, Building2, ArrowLeft, MessageCircle, Send, Trash2,
} from 'lucide-react';
import type { Movie, Review } from '../types';
import {
  fetchMovieById, fetchSimilarMovies, fetchReviewsForMovie, addReview, deleteReview,
  isFavorited, isWatchlisted, toggleFavorite, toggleWatchlist, recordView,
  fetchUserRating, setUserRating,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import RatingStars from '../components/ui/RatingStars';
import GenreBadge from '../components/ui/GenreBadge';
import MovieCard from '../components/ui/MovieCard';
import Modal from '../components/ui/Modal';
import { DetailsSkeleton } from '../components/ui/Skeletons';
import jsPDF from 'jspdf';

export default function MovieDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState(false);
  const [watch, setWatch] = useState(false);
  const [userScore, setUserScore] = useState<number | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(8);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const m = await fetchMovieById(id);
        setMovie(m);
        if (m) {
          const [sim, revs] = await Promise.all([
            fetchSimilarMovies(m.id, m.genres?.map((g) => g.id) ?? [], 6),
            fetchReviewsForMovie(m.id),
          ]);
          setSimilar(sim);
          setReviews(revs);

          if (user) {
            const [f, w, r] = await Promise.all([
              isFavorited(m.id, user.id),
              isWatchlisted(m.id, user.id),
              fetchUserRating(m.id, user.id),
            ]);
            setFav(f);
            setWatch(w);
            setUserScore(r);
            recordView(m.id, user.id);
          }
        }
      } catch (err) {
        console.error('Movie load error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, user]);

  const handleFav = async () => {
    if (!user || !movie) { showToast('Sign in to save favorites', 'info'); navigate('/login'); return; }
    try {
      const added = await toggleFavorite(movie.id, user.id);
      setFav(added);
      showToast(added ? 'Added to favorites' : 'Removed from favorites', added ? 'success' : 'info');
    } catch { showToast('Failed to update', 'error'); }
  };

  const handleWatch = async () => {
    if (!user || !movie) { showToast('Sign in to use watchlist', 'info'); navigate('/login'); return; }
    try {
      const added = await toggleWatchlist(movie.id, user.id);
      setWatch(added);
      showToast(added ? 'Added to watchlist' : 'Removed from watchlist', added ? 'success' : 'info');
    } catch { showToast('Failed to update', 'error'); }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: movie?.title, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard', 'success');
    }
  };

  const handleRate = async (score: number) => {
    if (!user || !movie) { showToast('Sign in to rate movies', 'info'); navigate('/login'); return; }
    try {
      await setUserRating(movie.id, user.id, score);
      setUserScore(score);
      showToast(`Rated ${score}/10`, 'success');
    } catch { showToast('Failed to save rating', 'error'); }
  };

  const submitReview = async () => {
    if (!user || !movie) return;
    if (!reviewText.trim()) { showToast('Write something first', 'error'); return; }
    try {
      const newReview = await addReview(movie.id, user.id, reviewRating, reviewText.trim());
      if (newReview) {
        setReviews((prev) => [{ ...newReview, profile }, ...prev]);
        showToast('Review posted!', 'success');
        setReviewText('');
        setReviewRating(8);
        setReviewModal(false);
      }
    } catch { showToast('Failed to post review', 'error'); }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Review deleted', 'info');
    } catch { showToast('Failed to delete', 'error'); }
  };

  const downloadPDF = () => {
    if (!movie) return;
    const doc = new jsPDF();
    let y = 20;

    doc.setFillColor(229, 9, 20);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('CineMatch AI', 105, 18, { align: 'center' });

    y = 45;
    doc.setTextColor(20, 20, 20);
    doc.setFontSize(18);
    doc.text(movie.title, 14, y);
    y += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    const meta = [
      `Release Date: ${movie.release_date ?? 'N/A'}`,
      `Runtime: ${movie.runtime} min`,
      `Language: ${movie.language}`,
      `Director: ${movie.director}`,
      `IMDb Rating: ${Number(movie.imdb_rating).toFixed(1)}/10`,
      `User Rating: ${Number(movie.user_rating).toFixed(1)}/10`,
      `Country: ${movie.country}`,
      `Production: ${movie.production}`,
      `Status: ${movie.status}`,
    ];
    meta.forEach((line) => { doc.text(line, 14, y); y += 7; });

    y += 4;
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Description', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    const splitDesc = doc.splitTextToSize(movie.description, 182);
    splitDesc.forEach((line: string) => { doc.text(line, 14, y); y += 6; });

    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(20, 20, 20);
    doc.text('Genres', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    doc.text(movie.genres?.map((g) => g.name).join(', ') || 'N/A', 14, y);
    y += 10;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(20, 20, 20);
    doc.text('Cast', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    const castText = doc.splitTextToSize(movie.cast_names.join(', '), 182);
    castText.forEach((line: string) => { doc.text(line, 14, y); y += 6; });

    doc.save(`CineMatch-${movie.title.replace(/[^a-z0-9]/gi, '_')}.pdf`);
    showToast('Movie details downloaded', 'success');
  };

  if (loading) return <div className="pt-16"><DetailsSkeleton /></div>;
  if (!movie) return (
    <div className="pt-32 text-center">
      <h1 className="text-2xl text-accent mb-4">Movie not found</h1>
      <Link to="/movies" className="text-primary">Browse all movies</Link>
    </div>
  );

  return (
    <div className="pt-16">
      {/* Banner */}
      <div className="relative h-[50vh] min-h-[400px] w-full overflow-hidden">
        <img src={movie.banner_url} alt={movie.title} className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = movie.poster_url; }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="absolute top-4 left-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/50 backdrop-blur-sm text-accent hover:bg-black/70 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 -mt-40 relative pb-12">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-shrink-0 mx-auto md:mx-0"
          >
            <div className="w-48 md:w-64 rounded-2xl overflow-hidden border-4 border-ink-50 shadow-2xl">
              <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/400x600/141414/666?text=${encodeURIComponent(movie.title)}`; }} />
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1 pt-32 md:pt-40"
          >
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-3">{movie.title}</h1>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="flex items-center gap-1.5 bg-primary/20 border border-primary/30 rounded-lg px-3 py-1">
                <Star className="w-4 h-4 fill-primary text-primary" />
                <span className="text-sm font-bold text-primary">{Number(movie.user_rating).toFixed(1)}</span>
              </div>
              <span className="text-sm text-ink-600">IMDb: {Number(movie.imdb_rating).toFixed(1)}</span>
              <span className="text-ink-500">·</span>
              <span className="text-sm text-ink-600">{movie.release_date?.substring(0, 4)}</span>
              <span className="text-ink-500">·</span>
              <span className="text-sm text-ink-600">{movie.runtime} min</span>
              <span className="text-ink-500">·</span>
              <span className="text-sm text-ink-600">{movie.language}</span>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-5">
              {movie.genres?.map((g) => <GenreBadge key={g.id} genre={g} size="sm" />)}
            </div>

            <p className="text-ink-600 leading-relaxed mb-6 max-w-2xl">{movie.description}</p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <button onClick={() => setTrailerOpen(true)} className="flex items-center gap-2 bg-primary text-white font-semibold rounded-lg px-5 py-2.5 hover:bg-primary/90 active:scale-95 transition-all">
                <Play className="w-5 h-5 fill-white" /> Watch Trailer
              </button>
              <ActionBtn active={fav} onClick={handleFav} icon={<Heart className={`w-5 h-5 ${fav ? 'fill-white' : ''}`} />} label="Favorite" />
              <ActionBtn active={watch} onClick={handleWatch} icon={<Bookmark className={`w-5 h-5 ${watch ? 'fill-white' : ''}`} />} label="Watchlist" />
              <ActionBtn onClick={handleShare} icon={<Share2 className="w-5 h-5" />} label="Share" />
              <ActionBtn onClick={downloadPDF} icon={<Download className="w-5 h-5" />} label="PDF" />
            </div>

            {/* User rating */}
            <div className="glass-card rounded-xl p-4 mb-6 max-w-md">
              <p className="text-sm text-ink-700 mb-2 font-medium">Your Rating</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <button
                    key={n}
                    onClick={() => handleRate(n)}
                    className={`w-7 h-7 rounded text-xs font-bold transition-colors ${
                      userScore && n <= userScore ? 'bg-primary text-white' : 'bg-white/5 text-ink-600 hover:bg-white/10'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {userScore && <p className="text-xs text-primary mt-2">You rated this {userScore}/10</p>}
            </div>
          </motion.div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="glass-card rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-accent mb-2">Details</h3>
            <DetailRow icon={Calendar} label="Release Date" value={movie.release_date ?? 'N/A'} />
            <DetailRow icon={Clock} label="Runtime" value={`${movie.runtime} min`} />
            <DetailRow icon={Globe} label="Language" value={movie.language} />
            <DetailRow icon={Globe} label="Country" value={movie.country} />
            <DetailRow icon={Building2} label="Production" value={movie.production} />
            <DetailRow icon={Film} label="Status" value={movie.status} />
          </div>

          <div className="glass-card rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-accent mb-2">Cast & Crew</h3>
            <DetailRow icon={User} label="Director" value={movie.director} />
            <div>
              <p className="text-xs text-ink-500 mb-2">Cast</p>
              <div className="flex flex-wrap gap-2">
                {movie.cast_names.map((c) => (
                  <span key={c} className="text-xs bg-white/5 rounded-full px-2.5 py-1 text-ink-700">{c}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-xl p-5">
            <h3 className="font-semibold text-accent mb-3">Ratings</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-ink-500 mb-1">User Rating</p>
                <RatingStars value={Number(movie.user_rating)} size="lg" />
              </div>
              <div>
                <p className="text-xs text-ink-500 mb-1">IMDb Rating</p>
                <RatingStars value={Number(movie.imdb_rating)} size="lg" />
              </div>
              <div>
                <p className="text-xs text-ink-500 mb-1">Popularity</p>
                <p className="text-2xl font-bold text-primary">{Math.round(movie.popularity).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-primary" />
              Reviews ({reviews.length})
            </h2>
            {user && (
              <button onClick={() => setReviewModal(true)} className="btn-primary text-sm">
                Write a Review
              </button>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="glass-card rounded-xl p-8 text-center">
              <MessageCircle className="w-10 h-10 text-ink-400 mx-auto mb-3" />
              <p className="text-ink-600">No reviews yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-xl p-5"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      {r.profile?.avatar_url ? (
                        <img src={r.profile.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-ink-200 flex items-center justify-center text-sm font-bold text-accent">
                          {r.profile?.display_name?.charAt(0).toUpperCase() ?? 'U'}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-accent text-sm">{r.profile?.display_name ?? 'Anonymous'}</p>
                        <div className="flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                          <span className="text-xs text-ink-600">{r.rating}/10</span>
                          <span className="text-xs text-ink-500">· {new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    {user?.id === r.user_id && (
                      <button onClick={() => handleDeleteReview(r.id)} className="text-ink-500 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-ink-600 text-sm leading-relaxed">{r.content}</p>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Similar movies */}
        {similar.length > 0 && (
          <section className="mt-10">
            <h2 className="section-title mb-4">Similar Movies</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {similar.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
            </div>
          </section>
        )}
      </div>

      {/* Trailer modal */}
      <Modal open={trailerOpen} onClose={() => setTrailerOpen(false)} title={movie.title} maxWidth="max-w-4xl">
        {movie.trailer_url ? (
          <div className="aspect-video rounded-lg overflow-hidden">
            <iframe
              src={movie.trailer_url}
              title={`${movie.title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        ) : (
          <p className="text-center text-ink-600 py-8">Trailer not available for this movie.</p>
        )}
      </Modal>

      {/* Review modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Write a Review">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-2">Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => setReviewRating(n)}
                  className={`w-8 h-8 rounded text-xs font-bold transition-colors ${
                    n <= reviewRating ? 'bg-primary text-white' : 'bg-white/5 text-ink-600 hover:bg-white/10'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-2">Your Review</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={5}
              placeholder="Share your thoughts about this movie..."
              className="input-field resize-none"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setReviewModal(false)} className="btn-ghost text-sm">Cancel</button>
            <button onClick={submitReview} className="btn-primary text-sm flex items-center gap-2">
              <Send className="w-4 h-4" /> Post Review
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ActionBtn({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 font-medium rounded-lg px-4 py-2.5 border transition-all active:scale-95 ${
        active ? 'bg-primary text-white border-primary' : 'bg-white/5 text-accent border-white/10 hover:bg-white/10'
      }`}
    >
      {icon}
      <span className="text-sm hidden sm:inline">{label}</span>
    </button>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-primary flex-shrink-0" />
      <span className="text-xs text-ink-500 w-24">{label}</span>
      <span className="text-sm text-accent">{value}</span>
    </div>
  );
}
