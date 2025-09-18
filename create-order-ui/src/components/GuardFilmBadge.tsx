import React from 'react';
interface GuardFilmBadgeProps {
  guardFilm: string;
}
export function GuardFilmBadge({
  guardFilm
}: GuardFilmBadgeProps) {
  const getGuardFilmStyles = () => {
    const filmType = guardFilm.toLowerCase();
    if (filmType === 'na') {
      return 'bg-gray-100 text-gray-600 border border-gray-200 shadow-gray-100/50';
    } else if (filmType.includes('without')) {
      return 'bg-red-50 text-red-600 border border-red-100 shadow-red-50/50';
    } else if (filmType.includes('skyline')) {
      return 'bg-sky-100 text-sky-700 border border-sky-200 shadow-sky-100/50';
    } else if (filmType.includes('hindustan')) {
      return 'bg-orange-100 text-orange-700 border border-orange-200 shadow-orange-100/50';
    } else if (filmType.includes('asia')) {
      return 'bg-teal-100 text-teal-700 border border-teal-200 shadow-teal-100/50';
    } else if (filmType.includes('rangoli')) {
      return 'bg-pink-100 text-pink-700 border border-pink-200 shadow-pink-100/50';
    } else {
      return 'bg-gray-100 text-gray-700 border border-gray-200 shadow-gray-100/50';
    }
  };
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getGuardFilmStyles()}`}>
      {guardFilm}
    </div>;
}