import React from 'react';
interface CompanyBadgeProps {
  company: string;
}
export function CompanyBadge({
  company
}: CompanyBadgeProps) {
  const getCompanyStyles = () => {
    const companyName = company.toLowerCase();
    if (companyName.includes('jsw')) {
      return 'bg-[#1A263B] text-white shadow-[#1A263B]/20';
    } else if (companyName.includes('tata')) {
      return 'bg-[#0B5ED7] text-white shadow-[#0B5ED7]/20';
    } else if (companyName.includes('amns')) {
      return 'bg-[#E53935] text-white shadow-[#E53935]/20';
    } else if (companyName.includes('posco')) {
      return 'bg-[#009688] text-white shadow-[#009688]/20';
    } else if (companyName.includes('jspl')) {
      return 'bg-[#FF8A3D] text-white shadow-[#FF8A3D]/20';
    } else if (companyName.includes('essar')) {
      return 'bg-[#673AB7] text-white shadow-[#673AB7]/20';
    } else if (companyName.includes('vss')) {
      return 'bg-[#795548] text-white shadow-[#795548]/20';
    } else {
      return 'bg-gray-600 text-white shadow-gray-600/20';
    }
  };
  return <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium shadow-sm ${getCompanyStyles()}`}>
      {company}
    </div>;
}