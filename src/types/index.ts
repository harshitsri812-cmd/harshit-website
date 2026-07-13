export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface Movie {
  id: string;
  tmdb_id: number | null;
  title: string;
  description: string;
  poster_url: string;
  banner_url: string;
  trailer_url: string | null;
  language: string;
  runtime: number;
  release_date: string | null;
  director: string;
  cast_names: string[];
  imdb_rating: number;
  user_rating: number;
  popularity: number;
  country: string;
  production: string;
  status: string;
  is_featured: boolean;
  is_trending: boolean;
  created_at: string;
  genres?: Genre[];
}

export interface Review {
  id: string;
  movie_id: string;
  user_id: string;
  rating: number;
  content: string;
  created_at: string;
  profile?: Profile | null;
}

export interface Rating {
  id: string;
  movie_id: string;
  user_id: string;
  score: number;
  created_at: string;
}

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export type SortOption = 'popularity' | 'rating' | 'release_date' | 'title';

export interface MovieFilters {
  search?: string;
  genre?: string;
  language?: string;
  year?: string;
  minRating?: string;
  sort?: SortOption;
  page?: number;
  perPage?: number;
}
