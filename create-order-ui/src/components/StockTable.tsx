import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { mockStockData } from '../utils/mockData';
import { ColorBadge } from './ColorBadge';
import { GradeBadge } from './GradeBadge';
import { ProductBadge } from './ProductBadge';
import { CompanyBadge } from './CompanyBadge';
import { TemperBadge } from './TemperBadge';
import { GuardFilmBadge } from './GuardFilmBadge';
import { CoatingBadge } from './CoatingBadge';
export function StockTable() {
  return <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Product
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Company
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Grade
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Color
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Coating
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Temper
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Guard Film
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Thickness
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Width
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Length
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Weight
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {mockStockData.map((item, index) => <tr key={item.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                <td className="px-4 py-3.5">
                  <ProductBadge product={item.product} />
                </td>
                <td className="px-4 py-3.5">
                  <CompanyBadge company={item.company} />
                </td>
                <td className="px-4 py-3.5">
                  <GradeBadge grade={item.grade} />
                </td>
                <td className="px-4 py-3.5">
                  <ColorBadge color={item.color} />
                </td>
                <td className="px-4 py-3.5">
                  <CoatingBadge coating={item.coating} />
                </td>
                <td className="px-4 py-3.5">
                  <TemperBadge temper={item.temper} />
                </td>
                <td className="px-4 py-3.5">
                  <GuardFilmBadge guardFilm={item.guardFilm} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-medium text-gray-700">
                    {item.thickness} mm
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-medium text-gray-700">
                    {item.width} mm
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-medium text-gray-700">
                    {item.length} mm
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className={`flex items-center gap-1.5 font-medium ${item.weight > 200 ? 'text-orange-500' : item.weight > 150 ? 'text-green-500' : 'text-[#3BAF7A]'}`}>
                    <span className="inline-block w-2 h-2 rounded-full bg-current"></span>
                    <span>{item.weight} Kg</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <button className="text-gray-500 hover:text-[#1A263B] transition-colors p-1 rounded-md hover:bg-gray-100">
                      <Pencil size={16} />
                    </button>
                    <button className="text-gray-500 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
}