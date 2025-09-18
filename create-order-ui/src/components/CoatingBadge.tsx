import React from 'react';
interface CoatingBadgeProps {
  coating: number;
}
export function CoatingBadge({
  coating
}: CoatingBadgeProps) {
  const getCoatingStyles = () => {
    if (coating <= 60) {
      return 'bg-blue-50 text-blue-700 border border-blue-100 shadow-blue-50/50';
    } else if (coating <= 100) {
      return 'bg-green-50 text-green-700 border border-green-100 shadow-green-50/50';
    } else if (coating <= 150) {
      return 'bg-amber-50 text-amber-700 border border-amber-100 shadow-amber-50/50';
    } else {
      return 'bg-red-50 text-red-700 border border-red-100 shadow-red-50/50';
    }
  };
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getCoatingStyles()}`}>
      {coating} GSM
    </div>;
}