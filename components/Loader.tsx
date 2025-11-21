import React from 'react';
import { FilmIcon } from './Icons';

export const Loader: React.FC<{ text?: string }> = ({ text = "Laster..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative">
        <div className="absolute inset-0 bg-amber-500 blur-lg opacity-20 rounded-full animate-pulse"></div>
        <FilmIcon className="w-12 h-12 text-amber-400 animate-spin duration-3000" />
      </div>
      <span className="text-amber-200 font-hollywood tracking-widest animate-pulse text-sm uppercase">
        {text}
      </span>
    </div>
  );
};