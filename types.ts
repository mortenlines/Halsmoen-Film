export interface SimilarMovie {
  title: string;
  year: string;
  reason: string;
}

export interface MovieDetails {
  title: string;
  year: string;
  director: string;
  genre: string[];
  cast: string[];
  rating: string;
  plot: string;
  funFact: string;
  tagline: string;
  similarMovies: SimilarMovie[];
}

export interface WatchedMovie {
  title: string;
  year: string;
  rating: string;
  addedAt: number;
}

export interface MovieState {
  data: MovieDetails | null;
  posterUrl: string | null;
  loadingText: boolean;
  loadingPoster: boolean;
  error: string | null;
}