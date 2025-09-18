interface TemperBadgeProps { temper: string }
export function TemperBadge({ temper }: TemperBadgeProps) {
  const t = temper.toLowerCase();
  const cls = t.includes('soft') ? 'bg-green-100 text-green-700 border border-green-200' :
    t.includes('hard') ? 'bg-red-100 text-red-700 border border-red-200' :
    t.includes('t1') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
    t.includes('t2') ? 'bg-amber-100 text-amber-700 border border-amber-200' :
    t.includes('t3') ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-gray-100 text-gray-700 border border-gray-200';
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${cls}`}>
    {temper}
  </div>;
}
