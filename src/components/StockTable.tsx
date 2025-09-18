import { useState } from 'react';
import { TrashIcon, ChevronUpIcon, ChevronDownIcon } from 'lucide-react';
import { ProductBadge } from './ui/ProductBadge';
import { CompanyBadge } from './ui/CompanyBadge';
import { GradeBadge } from './ui/GradeBadge';
import { ColorBadge } from './ui/ColorBadge';
import { CoatingBadge } from './ui/CoatingBadge';
import { TemperBadge } from './ui/TemperBadge';
import { GuardFilmBadge } from './ui/GuardFilmBadge';

// Helper function to determine color based on weight
const getWeightColor = (weight: string) => {
  const numWeight = parseInt(weight.replace(' Kg', ''));
  if (numWeight >= 1000) return 'text-state-error font-semibold';
  if (numWeight >= 500) return 'text-accent-orange font-semibold';
  if (numWeight >= 200) return 'text-state-warning font-semibold';
  return 'text-state-success font-semibold';
};

// Robust numeric parser for weights like "1234 Kg" or malformed strings
const parseKg = (val: string | number | undefined | null): number => {
  const s = String(val ?? '').trim();
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  return isNaN(n) ? 0 : n;
};

export type StockRow = {
  id: number | string;
  productKey?: string;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardfilm: string;
  thickness: string;
  width: string;
  length: string;
  totalWeight: string;
  availableWeight: string;
  holdWeight: string;
  lastUpdatedAt?: number;
  entriesCount?: number;
};

type Props = {
  stocks: StockRow[];
  onDelete: (id: number | string) => void;
  onRowClick?: (id: number | string) => void;
};

export const StockTable = ({ stocks, onDelete, onRowClick }: Props) => {
  const [sortField, setSortField] = useState<keyof StockRow | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [animatedId, setAnimatedId] = useState<number | string | null>(null);

  const handleSort = (field: keyof StockRow) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  const handleRowHover = (id: number | string) => {
    setAnimatedId(id);
  };
  const sortedStocks = [...stocks].sort((a, b) => {
    if (!sortField) return 0;
    let aValue: string | number = a[sortField] as any;
    let bValue: string | number = b[sortField] as any;
    // Handle numeric values in strings (like "246 Kg")
    if (sortField === 'weight') {
      const aStr = String(aValue);
      const bStr = String(bValue);
      aValue = parseInt(aStr.replace(' Kg', ''));
      bValue = parseInt(bStr.replace(' Kg', ''));
    } else if (!isNaN(parseInt(String(aValue)))) {
      aValue = parseInt(String(aValue));
      bValue = parseInt(String(bValue));
    }
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const columns = [
    { field: 'product', label: 'Product' },
    { field: 'company', label: 'Company' },
    { field: 'grade', label: 'Grade' },
    { field: 'color', label: 'Color' },
    { field: 'coating', label: 'Coating' },
    { field: 'temper', label: 'Temper' },
    { field: 'guardfilm', label: 'Guard Film' },
    { field: 'thickness', label: 'Thickness' },
    { field: 'width', label: 'Width' },
    { field: 'length', label: 'Length' },
    { field: 'totalWeight', label: 'Total Weight' },
    { field: 'availableWeight', label: 'Available Weight' },
    { field: 'holdWeight', label: 'Hold Weight' },
    { field: 'entriesCount', label: '# Entries' },
    { field: 'lastUpdatedAt', label: 'Last Updated' },
  ] as const;

  return (
    <div className="bg-white rounded-xl shadow-card overflow-hidden transition-all duration-300 hover:shadow-elevated">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-primary/5 border-b border-neutral-gray/10">
              {columns.map((column) => (
                <th
                  key={column.field}
                  className="px-4 py-3 text-left text-sm font-semibold text-primary cursor-pointer hover:bg-primary/10 transition-all duration-200"
                  onClick={() => handleSort(column.field as keyof StockRow)}
                >
                  <div className="flex items-center gap-1">
                    {column.label}
                    {sortField === column.field ? (
                      sortDirection === 'asc' ? (
                        <ChevronUpIcon size={16} className="text-accent-green animate-bounce" />
                      ) : (
                        <ChevronDownIcon size={16} className="text-accent-green animate-bounce" />
                      )
                    ) : (
                      <div className="w-4"></div>
                    )}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedStocks.map((stock, index) => (
              <tr
                key={stock.id}
                className={`border-b border-neutral-gray/10 transition-all duration-200 
                  ${index % 2 === 0 ? 'bg-white' : 'bg-neutral-light/30'} 
                  hover:bg-primary/5 ${animatedId === stock.id ? 'bg-primary/10' : ''}`}
                onMouseEnter={() => handleRowHover(stock.id)}
                onMouseLeave={() => setAnimatedId(null)}
                onClick={() => onRowClick?.(stock.id)}
                data-product-key={(stock as any).productKey || ''}
              >
                <td className="px-4 py-3 text-sm font-medium">
                  <ProductBadge product={stock.product} />
                </td>
                <td className="px-4 py-3 text-sm"><CompanyBadge company={stock.company} /></td>
                <td className="px-4 py-3 text-sm"><GradeBadge grade={stock.grade} /></td>
                <td className="px-4 py-3 text-sm"><ColorBadge color={stock.color} /></td>
                <td className="px-4 py-3 text-sm"><CoatingBadge coating={stock.coating} /></td>
                <td className="px-4 py-3 text-sm"><TemperBadge temper={stock.temper} /></td>
                <td className="px-4 py-3 text-sm"><GuardFilmBadge guardFilm={stock.guardfilm} /></td>
                <td className="px-4 py-3 text-sm">{stock.thickness}</td>
                <td className="px-4 py-3 text-sm">{stock.width}</td>
                <td className="px-4 py-3 text-sm">{stock.length}</td>
                <td className={`px-4 py-3 text-sm ${getWeightColor(stock.totalWeight)}`}>
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 w-full max-w-[120px]"
                      style={{ width: `${Math.min(parseKg(stock.totalWeight) / 20, 120)}px` }}
                    ></div>
                    <div>{stock.totalWeight}</div>
                  </div>
                </td>
                <td className={`px-4 py-3 text-sm ${getWeightColor(stock.availableWeight || `${parseKg(stock.totalWeight) - parseKg(stock.holdWeight)} Kg`)}`}>
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 w-full max-w-[120px]"
                      style={{ width: `${Math.min(parseKg(stock.availableWeight || `${parseKg(stock.totalWeight) - parseKg(stock.holdWeight)}`) / 20, 120)}px` }}
                    ></div>
                    <div>{stock.availableWeight || `${parseKg(stock.totalWeight) - parseKg(stock.holdWeight)} Kg`}</div>
                  </div>
                </td>
                <td className={`px-4 py-3 text-sm ${getWeightColor(stock.holdWeight)}`}>
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 w-full max-w-[120px]"
                      style={{ width: `${Math.min(parseKg(stock.holdWeight) / 20, 120)}px` }}
                    ></div>
                    <div>{stock.holdWeight || '0 Kg'}</div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">{stock.entriesCount ?? 0}</td>
                <td className="px-4 py-3 text-sm">{stock.lastUpdatedAt ? new Date(stock.lastUpdatedAt * 1000).toLocaleString() : '-'}</td>
                <td className="px-4 py-3 text-sm" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-2">
                    <button
                      className="p-1.5 rounded-md text-neutral-gray hover:text-state-error hover:bg-state-error/10 transition-all duration-200 hover:scale-110"
                      title="Delete"
                      onClick={(e) => { e.stopPropagation(); onDelete(stock.id); }}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};