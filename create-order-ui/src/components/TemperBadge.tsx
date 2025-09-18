import React from 'react';
interface TemperBadgeProps {
  temper: string;
}
export function TemperBadge({
  temper
}: TemperBadgeProps) {
  const getTemperStyles = () => {
    const temperType = temper.toLowerCase();
    if (temperType.includes('soft')) {
      return 'bg-green-100 text-green-700 border border-green-200 shadow-green-100/50';
    } else if (temperType.includes('hard')) {
      return 'bg-red-100 text-red-700 border border-red-200 shadow-red-100/50';
    } else if (temperType.includes('t1')) {
      return 'bg-blue-100 text-blue-700 border border-blue-200 shadow-blue-100/50';
    } else if (temperType.includes('t2')) {
      return 'bg-amber-100 text-amber-700 border border-amber-200 shadow-amber-100/50';
    } else if (temperType.includes('t3')) {
      return 'bg-purple-100 text-purple-700 border border-purple-200 shadow-purple-100/50';
    } else {
      return 'bg-gray-100 text-gray-700 border border-gray-200 shadow-gray-100/50';
    }
  };
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getTemperStyles()}`}>
      {temper}
    </div>;
}