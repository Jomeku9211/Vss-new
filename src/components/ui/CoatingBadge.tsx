interface CoatingBadgeProps { coating: number | string }
export function CoatingBadge({ coating }: CoatingBadgeProps) {
  const v = typeof coating === 'string' ? parseFloat(coating) : coating;
  const cls = v <= 60 ? 'bg-blue-50 text-blue-700 border border-blue-100' :
    v <= 100 ? 'bg-green-50 text-green-700 border border-green-100' :
    v <= 150 ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-red-50 text-red-700 border border-red-100';
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${cls}`}>
    {v} GSM
  </div>;
}
