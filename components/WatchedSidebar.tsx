import React from 'react';
import { WatchedMovie } from '../types';
import { CloseIcon, StarIcon, FilmIcon } from './Icons';

interface WatchedSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  watchedMovies: WatchedMovie[];
  onRemove: (title: string) => void;
}

export const WatchedSidebar: React.FC<WatchedSidebarProps> = ({ isOpen, onClose, watchedMovies, onRemove }) => {
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-stone-950 border-l border-amber-600/30 shadow-2xl z-50 transform transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between bg-stone-900">
          <div>
            <h2 className="font-hollywood text-2xl text-amber-500">Mitt Arkiv</h2>
            <p className="text-xs text-stone-500">Filmer du har sett ({watchedMovies.length})</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-stone-800 rounded-full text-stone-400 hover:text-white transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {watchedMovies.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-stone-600 space-y-4 opacity-50">
              <FilmIcon className="w-16 h-16" />
              <p className="font-hollywood tracking-widest">Arkivet er tomt</p>
            </div>
          ) : (
            watchedMovies.map((movie) => (
              <div 
                key={movie.title} 
                className="group relative bg-stone-900 p-4 rounded border border-stone-800 hover:border-amber-600/50 transition-all duration-300 flex flex-col"
              >
                {/* Decorative Perforations for Ticket Look */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-stone-950 rounded-r-full border-r border-stone-800" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-stone-950 rounded-l-full border-l border-stone-800" />

                <div className="flex justify-between items-start pl-3 pr-3">
                  <div>
                    <h3 className="font-bold text-stone-200 leading-tight">{movie.title}</h3>
                    <div className="flex items-center mt-1 text-xs text-stone-500 space-x-3">
                      <span>{movie.year}</span>
                      <span className="flex items-center text-amber-500/80">
                        <StarIcon className="w-3 h-3 mr-1 fill-current" /> {movie.rating}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => onRemove(movie.title)}
                    className="text-stone-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    title="Fjern fra arkiv"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-800 bg-stone-900 text-center">
           <p className="text-xs text-stone-600 font-mono">Halsmoen Filmsøk &copy;</p>
        </div>
      </div>
    </>
  );
};