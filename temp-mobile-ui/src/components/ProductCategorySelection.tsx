import React from 'react';
import { ChevronRightIcon } from 'lucide-react';
interface ProductCategorySelectionProps {
  onCategorySelect: (category: string) => void;
}
const productCategories = ['HR SHEET', 'HR COIL', 'CR SHEET', 'CR COIL', 'GP SHEET', 'GP COIL', 'GC SHEET', 'GC COIL', 'CP SHEET', 'CP COIL', 'COLOR COIL', 'PROFILE SHEET'];
export function ProductCategorySelection({
  onCategorySelect
}: ProductCategorySelectionProps) {
  return <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-[#1A263B] font-['Poppins']">
        Select Product Category
      </h2>
      <div className="grid grid-cols-1 gap-3 mt-4">
        {productCategories.map(category => <button key={category} onClick={() => onCategorySelect(category)} className="flex items-center justify-between p-4 text-left bg-white border border-[#E5E7EB] rounded-lg hover:border-[#1A263B] transition-colors">
            <span className="font-medium text-[#1A263B]">{category}</span>
            <ChevronRightIcon size={20} className="text-[#7A8899]" />
          </button>)}
      </div>
    </div>;
}