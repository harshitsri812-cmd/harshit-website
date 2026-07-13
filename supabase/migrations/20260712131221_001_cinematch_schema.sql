/*
# CineMatch AI — Core Schema

Creates the full movie recommendation schema with auth-aware row-level security.

## Tables created
- `profiles` — public user profile data (avatar, bio, display name). One row per auth user.
- `genres` — movie genres (Action, Comedy, Drama, ...).
- `movies` — full movie catalog (title, poster, banner, trailer, runtime, ratings, etc.).
- `movie_genres` — many-to-many join between movies and genres.
- `reviews` — user reviews on movies (text + rating).
- `ratings` — single user rating per movie (1-10).
- `favorites` — movies a user has favorited.
- `watchlist` — movies a user wants to watch later.
- `recently_viewed` — history of movies a user has viewed.
- `notifications` — in-app notifications for a user.

## Security
- `profiles`: owner can read/update own row; any authenticated user can read.
- `genres`, `movies`, `movie_genres`: public read; authenticated writes (admin gate in UI).
- `reviews`, `ratings`: public read; owner-scoped writes.
- `favorites`, `watchlist`, `recently_viewed`, `notifications`: owner-scoped CRUD.

## Notes
1. Owner tables have `user_id uuid NOT NULL DEFAULT auth.uid()`.
2. Uses `gen_random_uuid()` for primary keys.
*/

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  avatar_url text,
  bio text DEFAULT '',
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- GENRES
CREATE TABLE IF NOT EXISTS genres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE genres ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "genres_select_all" ON genres;
CREATE POLICY "genres_select_all" ON genres FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "genres_insert_auth" ON genres;
CREATE POLICY "genres_insert_auth" ON genres FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "genres_update_auth" ON genres;
CREATE POLICY "genres_update_auth" ON genres FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "genres_delete_auth" ON genres;
CREATE POLICY "genres_delete_auth" ON genres FOR DELETE TO authenticated USING (true);

-- MOVIES
CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id bigint UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  poster_url text NOT NULL DEFAULT '',
  banner_url text NOT NULL DEFAULT '',
  trailer_url text,
  language text NOT NULL DEFAULT 'English',
  runtime integer NOT NULL DEFAULT 0,
  release_date date,
  director text NOT NULL DEFAULT '',
  cast_names text[] NOT NULL DEFAULT '{}',
  imdb_rating numeric(3,1) NOT NULL DEFAULT 0.0,
  user_rating numeric(3,1) NOT NULL DEFAULT 0.0,
  popularity numeric(10,2) NOT NULL DEFAULT 0.0,
  country text NOT NULL DEFAULT '',
  production text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Released',
  is_featured boolean NOT NULL DEFAULT false,
  is_trending boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE movies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "movies_select_all" ON movies;
CREATE POLICY "movies_select_all" ON movies FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "movies_insert_auth" ON movies;
CREATE POLICY "movies_insert_auth" ON movies FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "movies_update_auth" ON movies;
CREATE POLICY "movies_update_auth" ON movies FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "movies_delete_auth" ON movies;
CREATE POLICY "movies_delete_auth" ON movies FOR DELETE TO authenticated USING (true);

-- MOVIE GENRES (join)
CREATE TABLE IF NOT EXISTS movie_genres (
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  genre_id uuid NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);
ALTER TABLE movie_genres ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "movie_genres_select_all" ON movie_genres;
CREATE POLICY "movie_genres_select_all" ON movie_genres FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "movie_genres_insert_auth" ON movie_genres;
CREATE POLICY "movie_genres_insert_auth" ON movie_genres FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "movie_genres_delete_auth" ON movie_genres;
CREATE POLICY "movie_genres_delete_auth" ON movie_genres FOR DELETE TO authenticated USING (true);

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 10),
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "reviews_select_all" ON reviews;
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "reviews_insert_own" ON reviews;
CREATE POLICY "reviews_insert_own" ON reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "reviews_update_own" ON reviews;
CREATE POLICY "reviews_update_own" ON reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "reviews_delete_own" ON reviews;
CREATE POLICY "reviews_delete_own" ON reviews FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RATINGS
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  score integer NOT NULL CHECK (score >= 1 AND score <= 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (movie_id, user_id)
);
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ratings_select_all" ON ratings;
CREATE POLICY "ratings_select_all" ON ratings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "ratings_insert_own" ON ratings;
CREATE POLICY "ratings_insert_own" ON ratings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "ratings_update_own" ON ratings;
CREATE POLICY "ratings_update_own" ON ratings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "ratings_delete_own" ON ratings;
CREATE POLICY "ratings_delete_own" ON ratings FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- FAVORITES
CREATE TABLE IF NOT EXISTS favorites (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, movie_id)
);
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "favorites_select_own" ON favorites;
CREATE POLICY "favorites_select_own" ON favorites FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "favorites_insert_own" ON favorites;
CREATE POLICY "favorites_insert_own" ON favorites FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "favorites_delete_own" ON favorites;
CREATE POLICY "favorites_delete_own" ON favorites FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- WATCHLIST
CREATE TABLE IF NOT EXISTS watchlist (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, movie_id)
);
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "watchlist_select_own" ON watchlist;
CREATE POLICY "watchlist_select_own" ON watchlist FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "watchlist_insert_own" ON watchlist;
CREATE POLICY "watchlist_insert_own" ON watchlist FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "watchlist_delete_own" ON watchlist;
CREATE POLICY "watchlist_delete_own" ON watchlist FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RECENTLY VIEWED
CREATE TABLE IF NOT EXISTS recently_viewed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE recently_viewed ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "recent_select_own" ON recently_viewed;
CREATE POLICY "recent_select_own" ON recently_viewed FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "recent_insert_own" ON recently_viewed;
CREATE POLICY "recent_insert_own" ON recently_viewed FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "recent_delete_own" ON recently_viewed;
CREATE POLICY "recent_delete_own" ON recently_viewed FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notif_select_own" ON notifications;
CREATE POLICY "notif_select_own" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_insert_own" ON notifications;
CREATE POLICY "notif_insert_own" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_update_own" ON notifications;
CREATE POLICY "notif_update_own" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_delete_own" ON notifications;
CREATE POLICY "notif_delete_own" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_movies_popularity ON movies(popularity DESC);
CREATE INDEX IF NOT EXISTS idx_movies_release_date ON movies(release_date DESC);
CREATE INDEX IF NOT EXISTS idx_movies_user_rating ON movies(user_rating DESC);
CREATE INDEX IF NOT EXISTS idx_movies_title ON movies(title);
CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_recent_user ON recently_viewed(user_id, viewed_at DESC);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
