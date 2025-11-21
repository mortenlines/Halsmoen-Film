import React from 'react';
import { MovieDetails } from '../types';
import { StarIcon, CalendarIcon, DirectorIcon, CastIcon, DefaultPosterIcon, FilmIcon, EyeIcon, CheckIcon } from './Icons';
import { Loader } from './Loader';

interface MovieCardProps {
  details: MovieDetails;
  posterUrl: string | null;
  isLoadingPoster: boolean;
  onSearchSimilar: (title: string) => void;
  isWatched: boolean;
  onToggleWatched: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ 
  details, 
  posterUrl, 
  isLoadingPoster, 
  onSearchSimilar,
  isWatched,
  onToggleWatched
}) => {
  return (
    <div className="w-full max-w-5xl bg-stone-900 border border-stone-800 shadow-2xl rounded-lg overflow-hidden mt-8 animate-[fadeIn_0.5s_ease-out]">
      {/* Ticket/Card Header - Gold Accent */}
      <div className="h-2 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600" />

      <div className="flex flex-col md:flex-row">
        {/* Left Side: Poster Area */}
        <div className="md:w-1/3 bg-black relative min-h-[400px] md:min-h-[600px] flex items-center justify-center border-b md:border-b-0 md:border-r border-stone-800">
          {isLoadingPoster ? (
            <Loader text="Utvikler plakat..." />
          ) : posterUrl ? (
            <div className="relative w-full h-full group">
               <img 
                src={posterUrl} 
                alt={`AI-generert plakat for ${details.title}`} 
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500" 
              />
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/70 text-xs text-center text-stone-400 font-mono">
                AI-generert tolkning
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-stone-600 space-y-2 p-4 text-center">
              <DefaultPosterIcon className="w-24 h-24 opacity-50" />
              <span className="font-hollywood text-sm tracking-widest">Ingen plakat tilgjengelig</span>
            </div>
          )}
        </div>

        {/* Right Side: Details Area */}
        <div className="md:w-2/3 p-8 md:p-10 flex flex-col relative">
          {/* Background Texture */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-20 pointer-events-none"></div>
          
          <div className="relative z-10">
            {/* Header Info */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-stone-800 border border-stone-700 text-amber-500 text-xs font-bold tracking-wider rounded-full uppercase">
                    {details.genre[0] || "Film"}
                    </span>
                    <div className="flex items-center text-amber-400 text-sm font-bold">
                    <StarIcon className="w-4 h-4 mr-1 fill-current" />
                    {details.rating}
                    </div>
                </div>
                
                {/* Watched Toggle Button */}
                <button 
                    onClick={onToggleWatched}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 text-sm font-bold uppercase tracking-wide ${
                        isWatched 
                        ? "bg-amber-600 border-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                        : "bg-stone-800/50 border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200"
                    }`}
                >
                    {isWatched ? (
                        <>
                           <CheckIcon className="w-4 h-4" /> Sett
                        </>
                    ) : (
                        <>
                           <EyeIcon className="w-4 h-4" /> Har sett
                        </>
                    )}
                </button>
              </div>
              
              <h2 className="text-4xl md:text-5xl font-hollywood text-stone-100 leading-tight mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white via-stone-200 to-stone-500">
                {details.title}
              </h2>
              
              <p className="text-amber-500/80 italic font-serif text-lg mb-4">"{details.tagline}"</p>
              
              <div className="flex items-center text-stone-400 text-sm space-x-6 border-b border-stone-800 pb-6">
                <div className="flex items-center">
                  <CalendarIcon className="w-4 h-4 mr-2 text-stone-500" />
                  {details.year}
                </div>
                <div className="flex items-center">
                   <DirectorIcon className="w-4 h-4 mr-2 text-stone-500" />
                   {details.director}
                </div>
              </div>
            </div>

            {/* Plot */}
            <div className="mb-8">
              <h3 className="font-hollywood text-stone-500 text-sm uppercase tracking-widest mb-3">Handling</h3>
              <p className="text-stone-300 leading-relaxed text-lg font-light">
                {details.plot}
              </p>
            </div>

            {/* Cast & Fun Fact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                 <h3 className="font-hollywood text-stone-500 text-sm uppercase tracking-widest mb-3 flex items-center">
                   <CastIcon className="w-4 h-4 mr-2" /> I rollene
                 </h3>
                 <ul className="space-y-1">
                   {details.cast.map((actor, i) => (
                     <li key={i} className="text-stone-300 border-l-2 border-stone-800 pl-3 hover:border-amber-500 transition-colors duration-300">
                       {actor}
                     </li>
                   ))}
                 </ul>
              </div>
              
              <div className="bg-stone-950/50 p-5 rounded border border-stone-800/50 relative overflow-hidden">
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-amber-500/10 rounded-full blur-xl"></div>
                <h3 className="font-hollywood text-amber-500 text-xs uppercase tracking-widest mb-2">Visste du at?</h3>
                <p className="text-stone-400 text-sm italic">
                  {details.funFact}
                </p>
              </div>
            </div>

            {/* Similar Movies */}
            {details.similarMovies && details.similarMovies.length > 0 && (
              <div className="border-t border-stone-800 pt-6">
                 <h3 className="font-hollywood text-stone-500 text-sm uppercase tracking-widest mb-4 flex items-center">
                   <FilmIcon className="w-4 h-4 mr-2" /> Du vil kanskje også like
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                   {details.similarMovies.map((movie, idx) => (
                     <button 
                       key={idx}
                       onClick={() => onSearchSimilar(movie.title)}
                       className="text-left group bg-stone-800/30 hover:bg-stone-800 p-3 rounded border border-stone-800 hover:border-amber-600/50 transition-all duration-300"
                     >
                       <div className="flex items-center justify-between mb-1">
                         <span className="font-bold text-stone-200 group-hover:text-amber-400 truncate">{movie.title}</span>
                         <span className="text-xs text-stone-500">{movie.year}</span>
                       </div>
                       <p className="text-xs text-stone-500 line-clamp-2 group-hover:text-stone-400">{movie.reason}</p>
                     </button>
                   ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};