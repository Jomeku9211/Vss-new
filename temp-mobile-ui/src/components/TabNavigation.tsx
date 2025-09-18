import React from 'react';
import { ShoppingCartIcon, PlusCircleIcon } from 'lucide-react';
interface TabNavigationProps {
  activeTab: 'order' | 'create';
  onTabChange: (tab: 'order' | 'create') => void;
}
export function TabNavigation({
  activeTab,
  onTabChange
}: TabNavigationProps) {
  return <div className="flex">
      <button onClick={() => onTabChange('create')} className={`flex items-center justify-center w-1/2 py-4 font-medium transition-colors ${activeTab === 'create' ? 'text-[#1A263B] border-t-2 border-[#1A263B]' : 'text-[#7A8899]'}`}>
        <PlusCircleIcon size={18} className="mr-2" />
        Create
      </button>
      <button onClick={() => onTabChange('order')} className={`flex items-center justify-center w-1/2 py-4 font-medium transition-colors ${activeTab === 'order' ? 'text-[#1A263B] border-t-2 border-[#1A263B]' : 'text-[#7A8899]'}`}>
        <ShoppingCartIcon size={18} className="mr-2" />
        Orders
      </button>
    </div>;
}