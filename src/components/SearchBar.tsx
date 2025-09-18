import React from 'react';
import { SearchIcon, XIcon } from 'lucide-react';
export const SearchBar = ({
  value,
  onChange,
  onClear
}) => {
  return <div className="relative group">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <SearchIcon size={18} className="text-neutral-gray group-hover:text-primary transition-colors duration-300" />
      </div>
      <input type="text" placeholder="Search by company, product, grade..." className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-300 bg-white shadow-sm group-hover:shadow-md group-hover:border-primary/30" value={value} onChange={onChange} />
      {value && <button onClick={onClear} className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-gray hover:text-primary transition-all duration-300 hover:rotate-90">
          <XIcon size={18} />
        </button>}
    </div>;
};