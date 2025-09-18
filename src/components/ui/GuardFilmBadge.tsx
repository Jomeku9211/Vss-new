interface GuardFilmBadgeProps { guardFilm: string }
export function GuardFilmBadge({ guardFilm }: GuardFilmBadgeProps) {
  const f = guardFilm.toLowerCase();
  const cls = f === 'na' ? 'bg-gray-100 text-gray-600 border border-gray-200' :
    f.includes('without') ? 'bg-red-50 text-red-600 border border-red-100' :
    f.includes('skyline') ? 'bg-sky-100 text-sky-700 border border-sky-200' :
    f.includes('hindustan') ? 'bg-orange-100 text-orange-700 border border-orange-200' :
    f.includes('asia') ? 'bg-teal-100 text-teal-700 border border-teal-200' :
    f.includes('rangoli') ? 'bg-pink-100 text-pink-700 border border-pink-200' : 'bg-gray-100 text-gray-700 border border-gray-200';
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${cls}`}>
    {guardFilm}
  </div>;
}
