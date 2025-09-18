import React from 'react';
import { ShoppingCart, Package2, Users, LogOut, PlusCircle } from 'lucide-react';
interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}
export function Sidebar({
  activePage,
  onNavigate
}: SidebarProps) {
  return <div className="w-[215px] bg-[#1A263B] text-white flex flex-col h-full">
      <div className="p-6 flex items-center gap-2 border-b border-[#25354C]">
        <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-sm font-semibold">
          SM
        </div>
        <span className="font-semibold text-lg">StockMaster</span>
      </div>
      <nav className="flex-1 py-6">
        <ul className="space-y-1">
          <li>
            <button onClick={() => onNavigate('orders')} className={`flex w-full items-center gap-3 px-6 py-3 hover:bg-[#25354C] transition-colors ${activePage === 'orders' ? 'bg-[#25354C]' : ''}`}>
              <ShoppingCart size={20} />
              <span>Orders</span>
            </button>
          </li>
          <li>
            <button onClick={() => onNavigate('createOrder')} className={`flex w-full items-center gap-3 px-6 py-3 hover:bg-[#25354C] transition-colors ${activePage === 'createOrder' ? 'bg-[#25354C]' : ''}`}>
              <PlusCircle size={20} />
              <span>Create Order</span>
            </button>
          </li>
          <li>
            <button onClick={() => onNavigate('stocks')} className={`flex w-full items-center gap-3 px-6 py-3 hover:bg-[#25354C] transition-colors ${activePage === 'stocks' ? 'bg-[#25354C]' : ''}`}>
              <Package2 size={20} />
              <span>Stocks</span>
            </button>
          </li>
          <li>
            <button onClick={() => onNavigate('users')} className={`flex w-full items-center gap-3 px-6 py-3 hover:bg-[#25354C] transition-colors ${activePage === 'users' ? 'bg-[#25354C]' : ''}`}>
              <Users size={20} />
              <span>Users</span>
            </button>
          </li>
        </ul>
      </nav>
      <div className="mt-auto border-t border-[#25354C]">
        <a href="#" className="flex items-center gap-3 px-6 py-4 hover:bg-[#25354C] transition-colors">
          <LogOut size={20} />
          <span>Logout</span>
        </a>
      </div>
    </div>;
}