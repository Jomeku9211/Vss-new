import React from 'react';
import { Search, Plus } from 'lucide-react';
interface StockHeaderProps {
  totalWeight: number;
}
export function StockHeader({
  totalWeight
}: StockHeaderProps) {
  return <div className="mb-6">
      <h1 className="text-2xl font-bold text-[#1A263B]">Stock Management</h1>
      <p className="text-[#7A8899] mb-6">Track and manage your inventory</p>
      <div className="flex items-center justify-between">
        <div className="relative w-[400px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search by company, product, grade..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 transition-shadow" />
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-sm text-[#7A8899] font-medium">
              Total Weight
            </div>
            <div className="flex items-end gap-2 mt-1">
              <span className="text-xl font-semibold text-[#1A263B]">
                {totalWeight}
              </span>
              <span className="text-[#3BAF7A] text-sm font-medium">Kg</span>
            </div>
          </div>
          <button className="bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm hover:shadow">
            <Plus size={18} />
            <span className="font-medium">Add Stock</span>
          </button>
        </div>
      </div>
    </div>;
}