import { WatchedMovie } from "../types";

const COOKIE_NAME = "halsmoen_watched_movies";
const EXPIRY_DAYS = 365;

export const getWatchedMovies = (): WatchedMovie[] => {
  try {
    const nameEQ = COOKIE_NAME + "=";
    const ca = document.cookie.split(';');
    for(let i=0;i < ca.length;i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1,c.length);
        if (c.indexOf(nameEQ) === 0) {
            const jsonStr = decodeURIComponent(c.substring(nameEQ.length,c.length));
            return JSON.parse(jsonStr);
        }
    }
    return [];
  } catch (e) {
    console.error("Failed to parse watched movies cookie", e);
    return [];
  }
};

export const saveWatchedMovies = (movies: WatchedMovie[]) => {
  try {
    // Keep only essential data to save cookie space
    const minimalData = movies.map(m => ({
        title: m.title,
        year: m.year,
        rating: m.rating,
        addedAt: m.addedAt
    }));
    
    const jsonStr = JSON.stringify(minimalData);
    const date = new Date();
    date.setTime(date.getTime() + (EXPIRY_DAYS*24*60*60*1000));
    const expires = "; expires=" + date.toUTCString();
    
    document.cookie = COOKIE_NAME + "=" + encodeURIComponent(jsonStr) + expires + "; path=/";
  } catch (e) {
    console.error("Failed to save cookie", e);
  }
};