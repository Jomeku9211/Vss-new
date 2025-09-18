interface ProductBadgeProps { product: string }
export function ProductBadge({ product }: ProductBadgeProps) {
  const p = product.toLowerCase();
  const cls = p.includes('gp') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
    p.includes('cr') ? 'bg-purple-100 text-purple-700 border border-purple-200' :
    p.includes('sheet') ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
    p.includes('hr') ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-gray-100 text-gray-700 border border-gray-200';
  return <div className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${cls}`}>
    {product.toUpperCase()}
  </div>;
}
