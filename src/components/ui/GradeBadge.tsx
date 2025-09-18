interface GradeBadgeProps { grade: string }
export function GradeBadge({ grade }: GradeBadgeProps) {
  const g = grade.toLowerCase();
  const cls = g.includes('prime') ? 'bg-yellow-500' :
    g === 'a' || g === '304' ? 'bg-indigo-500' :
    g === '430' ? 'bg-pink-500' :
    g.includes('180') ? 'bg-cyan-500' :
    g.includes('220') ? 'bg-violet-500' : 'bg-orange-500';
  return <div className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm text-white ${cls}`}>
    {grade}
  </div>;
}
