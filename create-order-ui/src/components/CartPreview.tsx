import React from 'react';
import { Trash2 } from 'lucide-react';
export function CartPreview({
  cart
}) {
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
  return <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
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
                Details
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Quantity
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Weight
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
            {cart.map((item, index) => <tr key={index} className="border-b border-gray-100">
                <td className="px-4 py-3 text-sm text-[#1A263B]">
                  <div className="font-medium">{item.category}</div>
                  <div className="text-xs text-[#7A8899]">{item.company}</div>
                </td>
                <td className="px-4 py-3 text-sm text-[#1A263B]">
                  <div>Grade: {item.grade}</div>
                  <div className="text-xs text-[#7A8899]">
                    {item.thickness}mm × {item.width}mm × {item.length}mm
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-right text-[#1A263B]">
                  {item.pcs} pcs
                </td>
                <td className="px-4 py-3 text-sm text-right text-[#1A263B]">
                  {item.totalWeight.toFixed(2)} kg
                </td>
                <td className="px-4 py-3 text-sm text-right font-medium text-[#1A263B]">
                  ₹{item.totalAmount.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-center">
                  <button className="text-gray-500 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>)}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-sm font-medium text-[#1A263B]">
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
              <td colSpan={4} className="px-4 py-2 text-sm text-right text-[#7A8899]">
                GST (18%)
              </td>
              <td className="px-4 py-2 text-sm text-right text-[#7A8899]">
                ₹{calculateGST().toFixed(2)}
              </td>
              <td></td>
            </tr>
            <tr>
              <td colSpan={4} className="px-4 py-3 text-sm font-medium text-right text-[#1A263B]">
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
    </div>;
}