import React from 'react';
import { Search, Film, Star, Clapperboard, Calendar, Users, Camera, Eye, Check, X, Archive } from 'lucide-react';

export const SearchIcon = ({ className }: { className?: string }) => <Search className={className} />;
export const FilmIcon = ({ className }: { className?: string }) => <Film className={className} />;
export const StarIcon = ({ className }: { className?: string }) => <Star className={className} />;
export const DirectorIcon = ({ className }: { className?: string }) => <Camera className={className} />;
export const CalendarIcon = ({ className }: { className?: string }) => <Calendar className={className} />;
export const CastIcon = ({ className }: { className?: string }) => <Users className={className} />;
export const DefaultPosterIcon = ({ className }: { className?: string }) => <Clapperboard className={className} />;
export const EyeIcon = ({ className }: { className?: string }) => <Eye className={className} />;
export const CheckIcon = ({ className }: { className?: string }) => <Check className={className} />;
export const CloseIcon = ({ className }: { className?: string }) => <X className={className} />;
export const ArchiveIcon = ({ className }: { className?: string }) => <Archive className={className} />;