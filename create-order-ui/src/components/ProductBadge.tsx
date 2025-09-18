import React from 'react';
interface ProductBadgeProps {
  product: string;
}
export function ProductBadge({
  product
}: ProductBadgeProps) {
  const getProductStyles = () => {
    const productType = product.toLowerCase();
    if (productType.includes('gp') || productType.includes('galvanized')) {
      return 'bg-blue-100 text-blue-700 border border-blue-200 shadow-blue-100/50';
    } else if (productType.includes('cr') || productType.includes('cold rolled')) {
      return 'bg-purple-100 text-purple-700 border border-purple-200 shadow-purple-100/50';
    } else if (productType.includes('sheet')) {
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-emerald-100/50';
    } else if (productType.includes('hr') || productType.includes('hot rolled')) {
      return 'bg-amber-100 text-amber-700 border border-amber-200 shadow-amber-100/50';
    } else {
      return 'bg-gray-100 text-gray-700 border border-gray-200 shadow-gray-100/50';
    }
  };
  return <div className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getProductStyles()}`}>
      {product}
    </div>;
}