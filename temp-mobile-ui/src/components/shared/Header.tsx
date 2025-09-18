import React from 'react';
import { ShoppingCartIcon } from 'lucide-react';
interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  clientName?: string;
}
export function Header({
  cartItemCount,
  onCartClick,
  clientName
}: HeaderProps) {
  return <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-[#1A263B] text-white">
      <div>
        <h1 className="text-xl font-bold font-['Poppins']">Stock Manager</h1>
        {clientName && <p className="text-sm text-[#7A8899]">Client: {clientName}</p>}
      </div>
      {cartItemCount > 0 && <button onClick={onCartClick} className="relative p-2">
          <ShoppingCartIcon size={24} />
          <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs font-bold text-white rounded-full bg-[#FF8A3D]">
            {cartItemCount}
          </span>
        </button>}
    </header>;
}