import { supabase } from '../lib/supabase';
import type { Movie, Genre, Review, MovieFilters, SortOption } from '../types';

const PER_PAGE = 12;

export async function fetchGenres(): Promise<Genre[]> {
  const { data, error } = await supabase.from('genres').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function fetchMoviesByGenreSlug(slug: string): Promise<Genre | null> {
  const { data, error } = await supabase.from('genres').select('*').eq('slug', slug).maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchMovieById(id: string): Promise<Movie | null> {
  const { data, error } = await supabase
    .from('movies')
    .select('*, movie_genres(genre_id, genres(id, name, slug))')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    genres: data.movie_genres?.map((mg: { genres: Genre }) => mg.genres).filter(Boolean) ?? [],
  } as Movie;
}

export async function fetchFeaturedMovie(): Promise<Movie | null> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .eq('is_featured', true)
    .order('popularity', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchTrending(limit = 10): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .eq('is_trending', true)
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchPopular(limit = 10): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchTopRated(limit = 10): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .order('user_rating', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchLatest(limit = 10): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .order('release_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchRecommended(limit = 12): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .order('user_rating', { ascending: false })
    .range(4, 4 + limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchSimilarMovies(movieId: string, genreIds: string[], limit = 6): Promise<Movie[]> {
  if (genreIds.length === 0) return [];
  const { data: links } = await supabase
    .from('movie_genres')
    .select('movie_id')
    .in('genre_id', genreIds)
    .neq('movie_id', movieId);
  if (!links || links.length === 0) return [];
  const ids = [...new Set(links.map((l) => l.movie_id))].slice(0, limit);
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .in('id', ids)
    .order('popularity', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

const sortMap: Record<SortOption, { column: string; ascending: boolean }> = {
  popularity: { column: 'popularity', ascending: false },
  rating: { column: 'user_rating', ascending: false },
  release_date: { column: 'release_date', ascending: false },
  title: { column: 'title', ascending: true },
};

export async function fetchFilteredMovies(filters: MovieFilters): Promise<{ movies: Movie[]; total: number }> {
  const { search, genre, language, year, minRating, sort = 'popularity', page = 1, perPage = PER_PAGE } = filters;
  let query = supabase.from('movies').select('*', { count: 'exact' });

  if (search) {
    query = query.ilike('title', `%${search}%`);
  }
  if (language) {
    query = query.eq('language', language);
  }
  if (year) {
    query = query.gte('release_date', `${year}-01-01`).lte('release_date', `${year}-12-31`);
  }
  if (minRating) {
    query = query.gte('user_rating', parseFloat(minRating));
  }
  if (genre) {
    const { data: links } = await supabase
      .from('movie_genres')
      .select('movie_id')
      .eq('genre_id', genre);
    if (!links || links.length === 0) return { movies: [], total: 0 };
    const ids = [...new Set(links.map((l) => l.movie_id))];
    query = query.in('id', ids);
  }

  const { column, ascending } = sortMap[sort];
  query = query.order(column, { ascending }).range((page - 1) * perPage, page * perPage - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { movies: data ?? [], total: count ?? 0 };
}

export async function fetchMoviesByGenre(genreId: string, limit = 20): Promise<Movie[]> {
  const { data: links } = await supabase.from('movie_genres').select('movie_id').eq('genre_id', genreId);
  if (!links || links.length === 0) return [];
  const ids = links.map((l) => l.movie_id);
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .in('id', ids)
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function searchMovies(query: string, limit = 5): Promise<Movie[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .ilike('title', `%${query}%`)
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchLanguages(): Promise<string[]> {
  const { data, error } = await supabase.from('movies').select('language');
  if (error) throw error;
  return [...new Set((data ?? []).map((d) => d.language))].sort();
}

export async function fetchYears(): Promise<string[]> {
  const { data, error } = await supabase.from('movies').select('release_date');
  if (error) throw error;
  const years = (data ?? [])
    .map((d) => d.release_date?.substring(0, 4))
    .filter(Boolean) as string[];
  return [...new Set(years)].sort().reverse();
}

// --- User actions ---

export async function toggleFavorite(movieId: string, userId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('favorites')
    .select('movie_id')
    .eq('user_id', userId)
    .eq('movie_id', movieId)
    .maybeSingle();
  if (existing) {
    await supabase.from('favorites').delete().eq('user_id', userId).eq('movie_id', movieId);
    return false;
  }
  await supabase.from('favorites').insert({ user_id: userId, movie_id: movieId });
  return true;
}

export async function toggleWatchlist(movieId: string, userId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('watchlist')
    .select('movie_id')
    .eq('user_id', userId)
    .eq('movie_id', movieId)
    .maybeSingle();
  if (existing) {
    await supabase.from('watchlist').delete().eq('user_id', userId).eq('movie_id', movieId);
    return false;
  }
  await supabase.from('watchlist').insert({ user_id: userId, movie_id: movieId });
  return true;
}

export async function isFavorited(movieId: string, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('favorites')
    .select('movie_id')
    .eq('user_id', userId)
    .eq('movie_id', movieId)
    .maybeSingle();
  return !!data;
}

export async function isWatchlisted(movieId: string, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('watchlist')
    .select('movie_id')
    .eq('user_id', userId)
    .eq('movie_id', movieId)
    .maybeSingle();
  return !!data;
}

export async function fetchUserFavorites(userId: string): Promise<Movie[]> {
  const { data: favs, error } = await supabase
    .from('favorites')
    .select('movie_id, movies(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (favs ?? []).map((f) => f.movies).filter(Boolean) as unknown as Movie[];
}

export async function fetchUserWatchlist(userId: string): Promise<Movie[]> {
  const { data: items, error } = await supabase
    .from('watchlist')
    .select('movie_id, movies(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (items ?? []).map((i) => i.movies).filter(Boolean) as unknown as Movie[];
}

export async function fetchRecentlyViewed(userId: string, limit = 10): Promise<Movie[]> {
  const { data: items, error } = await supabase
    .from('recently_viewed')
    .select('movie_id, viewed_at, movies(*)')
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (items ?? []).map((i) => i.movies).filter(Boolean) as unknown as Movie[];
}

export async function recordView(movieId: string, userId: string): Promise<void> {
  await supabase.from('recently_viewed').insert({ user_id: userId, movie_id: movieId });
}

export async function fetchReviewsForMovie(movieId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, profile:profiles!reviews_user_id_fkey(id, display_name, avatar_url)')
    .eq('movie_id', movieId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({ ...r, profile: r.profile })) as Review[];
}

export async function fetchUserRating(movieId: string, userId: string): Promise<number | null> {
  const { data } = await supabase
    .from('ratings')
    .select('score')
    .eq('movie_id', movieId)
    .eq('user_id', userId)
    .maybeSingle();
  return data?.score ?? null;
}

export async function setUserRating(movieId: string, userId: string, score: number): Promise<void> {
  const { data: existing } = await supabase
    .from('ratings')
    .select('id')
    .eq('movie_id', movieId)
    .eq('user_id', userId)
    .maybeSingle();
  if (existing) {
    await supabase.from('ratings').update({ score }).eq('id', existing.id);
  } else {
    await supabase.from('ratings').insert({ movie_id: movieId, user_id: userId, score });
  }
}

export async function addReview(movieId: string, userId: string, rating: number, content: string): Promise<Review | null> {
  const { data, error } = await supabase
    .from('reviews')
    .insert({ movie_id: movieId, user_id: userId, rating, content })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await supabase.from('reviews').delete().eq('id', reviewId);
}

export async function fetchNotifications(userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function markNotificationRead(id: string): Promise<void> {
  await supabase.from('notifications').update({ read: true }).eq('id', id);
}

export async function fetchRecommendationsForUser(userId: string, limit = 12): Promise<{ movies: Movie[]; reason: string }> {
  // Get user's favorite movies and their genres
  const { data: favs } = await supabase
    .from('favorites')
    .select('movie_id')
    .eq('user_id', userId);
  const favIds = (favs ?? []).map((f) => f.movie_id);

  // Get recently viewed
  const { data: recent } = await supabase
    .from('recently_viewed')
    .select('movie_id')
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .limit(5);
  const recentIds = (recent ?? []).map((r) => r.movie_id);

  const seedIds = [...new Set([...favIds, ...recentIds])];

  if (seedIds.length === 0) {
    // No history — return top rated as "Top Picks"
    const movies = await fetchTopRated(limit);
    return { movies, reason: 'Top Picks For You' };
  }

  // Find genres of favorite/recent movies
  const { data: links } = await supabase
    .from('movie_genres')
    .select('genre_id, movie_id')
    .in('movie_id', seedIds);
  if (!links || links.length === 0) {
    const movies = await fetchTopRated(limit);
    return { movies, reason: 'Top Picks For You' };
  }

  const genreCounts = new Map<string, number>();
  links.forEach((l) => genreCounts.set(l.genre_id, (genreCounts.get(l.genre_id) ?? 0) + 1));
  const topGenres = [...genreCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g);

  // Find movies in those genres, excluding already-seen
  const { data: simLinks } = await supabase
    .from('movie_genres')
    .select('movie_id')
    .in('genre_id', topGenres)
    .not('movie_id', 'in', `(${seedIds.join(',')})`);
  if (!simLinks || simLinks.length === 0) {
    const movies = await fetchTopRated(limit);
    return { movies, reason: 'Top Picks For You' };
  }

  const candidateIds = [...new Set(simLinks.map((l) => l.movie_id))].slice(0, limit * 2);
  const { data: movies, error } = await supabase
    .from('movies')
    .select('*')
    .in('id', candidateIds)
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;

  const reason = favIds.length > 0 ? 'Because you favorited similar movies' : 'Because you watched similar movies';
  return { movies: movies ?? [], reason };
}
