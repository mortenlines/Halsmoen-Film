import React, { useState, useCallback, useEffect, useRef } from 'react';
import { fetchMovieDetails, generateMoviePoster, fetchSearchSuggestions } from './services/geminiService';
import { MovieDetails, MovieState, WatchedMovie } from './types';
import { MovieCard } from './components/MovieCard';
import { SearchIcon, FilmIcon, ArchiveIcon } from './components/Icons';
import { Loader } from './components/Loader';
import { WatchedSidebar } from './components/WatchedSidebar';
import { getWatchedMovies, saveWatchedMovies } from './utils/cookie';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<MovieState>({
    data: null,
    posterUrl: null,
    loadingText: false,
    loadingPoster: false,
    error: null,
  });
  
  // Watched List State
  const [watchedMovies, setWatchedMovies] = useState<WatchedMovie[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Suggestions State
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Load cookies on mount
  useEffect(() => {
    const savedMovies = getWatchedMovies();
    setWatchedMovies(savedMovies);
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced suggestion fetching
  useEffect(() => {
    const timer = setTimeout(async () => {
        if (query.length >= 3 && !state.loadingText) {
            const results = await fetchSearchSuggestions(query);
            if (results.length > 0) {
                setSuggestions(results);
                setShowSuggestions(true);
            }
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [query, state.loadingText]);

  const executeSearch = useCallback(async (searchQuery: string) => {
     if (!searchQuery.trim()) return;

     // Close suggestions and update query visually
     setShowSuggestions(false);
     setQuery(searchQuery);

    setState(prev => ({ ...prev, loadingText: true, loadingPoster: false, error: null, data: null, posterUrl: null }));

    try {
      const details = await fetchMovieDetails(searchQuery);
      
      setState(prev => ({ 
        ...prev, 
        loadingText: false, 
        data: details,
        loadingPoster: true
      }));

      generatePoster(details.title, details.plot);

    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        loadingText: false, 
        error: err instanceof Error ? err.message : 'En ukjent feil oppstod.' 
      }));
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleSuggestionClick = (suggestion: string) => {
      executeSearch(suggestion);
  };

  const generatePoster = async (title: string, plot: string) => {
    try {
      const url = await generateMoviePoster(title, plot);
      setState(prev => ({ 
        ...prev, 
        posterUrl: url,
        loadingPoster: false
      }));
    } catch (err) {
       console.warn("Poster generation failed silently", err);
       setState(prev => ({ ...prev, loadingPoster: false }));
    }
  };

  // Toggle Watched Status
  const handleToggleWatched = () => {
    if (!state.data) return;

    const isAlreadyWatched = watchedMovies.some(m => m.title === state.data!.title);
    let newWatchedList: WatchedMovie[];

    if (isAlreadyWatched) {
        newWatchedList = watchedMovies.filter(m => m.title !== state.data!.title);
    } else {
        const newMovie: WatchedMovie = {
            title: state.data.title,
            year: state.data.year,
            rating: state.data.rating,
            addedAt: Date.now()
        };
        newWatchedList = [newMovie, ...watchedMovies];
    }

    setWatchedMovies(newWatchedList);
    saveWatchedMovies(newWatchedList);
  };

  const handleRemoveFromSidebar = (title: string) => {
      const newList = watchedMovies.filter(m => m.title !== title);
      setWatchedMovies(newList);
      saveWatchedMovies(newList);
  };

  const isCurrentMovieWatched = state.data ? watchedMovies.some(m => m.title === state.data!.title) : false;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col items-center relative overflow-x-hidden selection:bg-amber-500 selection:text-black">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-stone-900 to-stone-950 z-0 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent z-10" />
      
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto p-6 z-10 flex items-center justify-between relative">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="p-2 bg-amber-500 rounded text-black">
                <FilmIcon className="w-6 h-6" />
            </div>
            <h1 className="font-hollywood text-2xl md:text-3xl text-stone-100 tracking-wide">
                Halsmoen <span className="text-amber-500">Filmsøk</span>
            </h1>
        </div>

        {/* Archive Button */}
        <button 
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-stone-900/80 border border-stone-700 rounded hover:border-amber-500 hover:text-amber-500 transition-all"
        >
            <ArchiveIcon className="w-5 h-5" />
            <span className="hidden md:inline text-sm font-hollywood tracking-widest">MITT ARKIV ({watchedMovies.length})</span>
            <span className="md:hidden text-sm font-bold">({watchedMovies.length})</span>
        </button>
      </header>

      {/* Sidebar */}
      <WatchedSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        watchedMovies={watchedMovies}
        onRemove={handleRemoveFromSidebar}
      />

      {/* Main Content */}
      <main className="w-full max-w-5xl px-4 md:px-6 py-10 z-10 flex flex-col items-center">
        
        {/* Search Section */}
        <div className="w-full max-w-2xl mb-12" ref={searchContainerRef}>
          <div className="text-center mb-8">
            <h2 className="font-hollywood text-4xl md:text-5xl mb-4 bg-gradient-to-b from-amber-200 to-amber-600 bg-clip-text text-transparent animate-shine">
              Oppdag Filmverdenen
            </h2>
            <p className="text-stone-500 font-light">
              Skriv inn en tittel nedenfor for å hente informasjon og AI-gjenskapte plakater.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-600 to-yellow-600 rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-stone-900 rounded-lg border border-stone-700 shadow-xl">
                <SearchIcon className="w-6 h-6 text-stone-500 ml-4" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    placeholder="Søk etter film eller TV-serie..."
                    className="w-full bg-transparent border-none p-4 text-lg text-stone-200 placeholder-stone-600 focus:ring-0 focus:outline-none font-body"
                    autoComplete="off"
                />
                <button 
                    type="submit"
                    disabled={state.loadingText}
                    className="bg-stone-800 hover:bg-amber-600 hover:text-stone-900 text-amber-500 font-hollywood font-bold py-4 px-8 transition-all duration-300 border-l border-stone-700 uppercase tracking-wider text-sm disabled:opacity-50 disabled:cursor-not-allowed rounded-r-lg"
                >
                    {state.loadingText ? "Søker..." : "Søk"}
                </button>
            </div>

            {/* Search Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-stone-950 border border-stone-700 rounded-lg shadow-2xl z-50 overflow-hidden animate-[fadeIn_0.2s_ease-out]">
                    <div className="h-1 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600"></div>
                    {suggestions.map((item, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => handleSuggestionClick(item)}
                            className="w-full text-left px-4 py-3 text-stone-300 hover:bg-stone-800 hover:text-amber-400 border-b border-stone-800 last:border-0 transition-colors duration-200 flex items-center gap-3"
                        >
                            <FilmIcon className="w-4 h-4 opacity-50" />
                            <span>{item}</span>
                        </button>
                    ))}
                </div>
            )}
          </form>
        </div>

        {/* Error State */}
        {state.error && (
          <div className="w-full max-w-2xl p-4 bg-red-900/20 border border-red-900/50 text-red-400 rounded-lg text-center mb-8 animate-bounce">
            {state.error}
          </div>
        )}

        {/* Loading State */}
        {state.loadingText && (
          <Loader text="Søker i arkivene..." />
        )}

        {/* Result State */}
        {!state.loadingText && state.data && (
          <MovieCard 
            details={state.data} 
            posterUrl={state.posterUrl} 
            isLoadingPoster={state.loadingPoster}
            onSearchSimilar={executeSearch}
            isWatched={isCurrentMovieWatched}
            onToggleWatched={handleToggleWatched}
          />
        )}

        {/* Empty State / Welcome */}
        {!state.loadingText && !state.data && !state.error && (
            <div className="mt-12 grid grid-cols-3 gap-4 opacity-20 pointer-events-none max-w-3xl">
                 <div className="h-64 bg-stone-800/50 rounded-lg transform -rotate-6 border border-stone-700"></div>
                 <div className="h-64 bg-stone-800/50 rounded-lg transform translate-y-4 border border-stone-700"></div>
                 <div className="h-64 bg-stone-800/50 rounded-lg transform rotate-6 border border-stone-700"></div>
            </div>
        )}

      </main>
      
      <footer className="w-full py-6 text-center text-stone-600 text-xs z-10 mt-auto border-t border-stone-900">
        <p>&copy; {new Date().getFullYear()} Halsmoen Studios. Drevet av Gemini.</p>
      </footer>
    </div>
  );
};

export default App;