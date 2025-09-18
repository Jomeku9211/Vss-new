import React from 'react';
interface ColorBadgeProps {
  color: string;
  label?: string;
}
export function ColorBadge({
  color,
  label
}: ColorBadgeProps) {
  const getColorStyles = () => {
    switch (color.toLowerCase()) {
      case 'blue':
        return 'bg-blue-500 text-white shadow-blue-500/20';
      case 'red':
        return 'bg-red-500 text-white shadow-red-500/20';
      case 'white':
        return 'bg-white text-gray-800 border border-gray-200 shadow-gray-200/50';
      case 'grey':
      case 'silver':
        return 'bg-gray-300 text-gray-700 shadow-gray-300/50';
      case 'green':
        return 'bg-green-500 text-white shadow-green-500/20';
      case 'bare':
      case 'gp':
        return 'bg-gray-100 text-gray-800 border border-gray-200 shadow-gray-200/50';
      default:
        return 'bg-gray-200 text-gray-800 shadow-gray-200/50';
    }
  };
  return <div className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium shadow-sm ${getColorStyles()}`}>
      {label || color}
    </div>;
}