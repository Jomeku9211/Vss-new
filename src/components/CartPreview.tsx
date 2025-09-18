import React from 'react';
import { Trash2 } from 'lucide-react';

interface CartPreviewProps {
  cart: any[];
  onRemoveItem?: (index: number) => void;
}

export function CartPreview({
  cart,
  onRemoveItem
}: CartPreviewProps) {
  if (cart.length === 0) return null;

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.totalAmount, 0);
  };

  const calculateGST = () => {
    return calculateSubtotal() * 0.18;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateGST();
  };

  const calculateTotalWeight = () => {
    return cart.reduce((sum, item) => sum + item.totalWeight, 0);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-4 py-3 flex justify-between items-center">
        <h2 className="font-semibold text-[#1A263B]">Cart</h2>
        <span className="text-sm text-[#7A8899]">{cart.length} item(s)</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Product
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Product Category
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Product Combination
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Quantity
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Weight
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Price/Kg
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Amount
              </th>
              <th className="text-center px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {cart.map((item, index) => (
              <tr key={index} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-[#1A263B]">
                  <div className="font-medium">{item.category}</div>
                </td>
                {/* Product Category Column */}
                <td className="px-4 py-3 text-sm text-[#1A263B]">
                  <div className="space-y-1">
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Company:</span> {item.company}
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Grade:</span> {item.grade}
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Color:</span> {item.color}
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Coating:</span> {item.coating}
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Temper:</span> {item.temper}
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Guard Film:</span> {item.guardFilm}
                    </div>
                  </div>
                </td>
                {/* Product Combination Column */}
                <td className="px-4 py-3 text-sm text-[#1A263B]">
                  <div className="space-y-1">
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Thickness:</span> {item.thickness}mm
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Width:</span> {
                        item.widthUnit === 'ft' 
                          ? `${item.widthFeet || 0}'${item.widthInches || 0}"` 
                          : `${item.width}mm`
                      }
                    </div>
                    {item.lengthEntries && item.lengthEntries.length > 0 && (
                      <div className="text-xs text-gray-600">
                        <span className="font-medium">Length:</span> {item.lengthEntries.map((entry, idx) => (
                          <span key={idx}>
                            {entry.unit === 'ft' 
                              ? `${entry.feet || 0}'${entry.inches || 0}"` 
                              : `${entry.length}mm`
                            } × {entry.pieces}pcs{idx < item.lengthEntries.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">Rate:</span> ₹{item.rate || 'N/A'}/kg
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium">GST:</span> {item.includeGST ? 'Included (18%)' : 'Excluded'}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-right text-[#1A263B]">
                  {item.lengthEntries ? 
                    item.lengthEntries.reduce((sum, entry) => sum + parseInt(entry.pieces || '0'), 0) + ' pcs' :
                    '0 pcs'
                  }
                </td>
                <td className="px-4 py-3 text-sm text-right text-[#1A263B]">
                  {item.totalWeight.toFixed(2)} kg
                </td>
                <td className="px-4 py-3 text-sm text-right text-[#1A263B]">
                  ₹{item.pricePerKg?.toFixed(2) || 'N/A'}
                </td>
                <td className="px-4 py-3 text-sm text-right font-medium text-[#1A263B]">
                  ₹{item.totalAmount.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-center">
                  <button 
                    className="text-gray-500 hover:text-red-500 transition-colors"
                    onClick={() => onRemoveItem?.(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan={5} className="px-4 py-3 text-sm font-medium text-[#1A263B]">
                Total
              </td>
              <td className="px-4 py-3 text-sm text-right font-medium text-[#1A263B]">
                {calculateTotalWeight().toFixed(2)} kg
              </td>
              <td className="px-4 py-3 text-sm text-right font-medium text-[#1A263B]">
                ₹{calculateSubtotal().toFixed(2)}
              </td>
              <td></td>
            </tr>
            <tr>
              <td colSpan={6} className="px-4 py-2 text-sm text-right text-[#7A8899]">
                GST (18%)
              </td>
              <td className="px-4 py-2 text-sm text-right text-[#7A8899]">
                ₹{calculateGST().toFixed(2)}
              </td>
              <td></td>
            </tr>
            <tr>
              <td colSpan={6} className="px-4 py-3 text-sm font-medium text-right text-[#1A263B]">
                Grand Total
              </td>
              <td className="px-4 py-3 text-sm font-medium text-right text-[#1A263B]">
                ₹{calculateTotal().toFixed(2)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
