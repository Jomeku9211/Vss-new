import React, { Component } from 'react';
import { XIcon, ShoppingCartIcon, TrashIcon, DownloadIcon, Share2Icon } from 'lucide-react';
import { CartItem, LengthEntry } from './MainApp';
interface CartProps {
  items: CartItem[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: () => void;
}
export function Cart({
  items,
  onClose,
  onRemoveItem,
  onPlaceOrder
}: CartProps) {
  const grandTotal = items.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalWeight = items.reduce((sum, item) => sum + item.totalWeight, 0);
  const handleDownloadPdf = (item: CartItem) => {
    // In a real app, this would generate a PDF
    alert(`Downloading PDF for ${item.category} - ${item.company}`);
  };
  const handleShareWhatsapp = (item: CartItem) => {
    // Create a message for WhatsApp
    const message = `Order details for ${item.client.name}:\n` + `Product: ${item.category} - ${item.company}\n` + `Grade: ${item.grade}\n` + `Total: ₹${item.totalAmount.toFixed(2)}\n`;
    // Encode the message for a URL
    const encodedMessage = encodeURIComponent(message);
    // Open WhatsApp with the message
    window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-full max-w-md max-h-[90vh] bg-white rounded-lg shadow-xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
          <div className="flex items-center">
            <ShoppingCartIcon size={20} className="mr-2 text-[#1A263B]" />
            <h2 className="text-xl font-semibold text-[#1A263B]">Your Cart</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-[#E5E7EB]">
            <XIcon size={20} />
          </button>
        </div>
        <div className="flex-1 p-4 overflow-y-auto">
          {items.length === 0 ? <div className="flex flex-col items-center justify-center h-40">
              <ShoppingCartIcon size={40} className="mb-2 text-[#7A8899]" />
              <p className="text-[#7A8899]">Your cart is empty</p>
            </div> : <div className="space-y-4">
              {items.map(item => <div key={item.id} className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-[#1A263B]">
                      {item.category}
                    </h3>
                    <button onClick={() => onRemoveItem(item.id)} className="p-1 text-red-500 hover:bg-red-50 rounded-full">
                      <TrashIcon size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm mb-3">
                    <div className="text-[#7A8899]">Client:</div>
                    <div>{item.client.name}</div>
                    <div className="text-[#7A8899]">Company:</div>
                    <div>{item.company}</div>
                    <div className="text-[#7A8899]">Grade:</div>
                    <div>{item.grade}</div>
                    <div className="text-[#7A8899]">Thickness:</div>
                    <div>{item.thickness} mm</div>
                    <div className="text-[#7A8899]">Width:</div>
                    <div>
                      {item.width.value}{' '}
                      {item.width.unit === 'mm' ? 'mm' : 'ft & in'}
                    </div>
                    <div className="text-[#7A8899]">Length & Pieces:</div>
                    <div>
                      {item.lengthEntries.map((entry: LengthEntry, index: number) => <div key={entry.id} className="text-xs mb-1">
                            {entry.length}{' '}
                            {entry.unit === 'mm' ? 'mm' : 'ft & in'} ×{' '}
                            {entry.pieces} pcs
                          </div>)}
                    </div>
                    <div className="text-[#7A8899]">Weight:</div>
                    <div>{item.totalWeight} kg</div>
                    <div className="text-[#7A8899]">Rate:</div>
                    <div>
                      ₹{item.ratePerKg}/kg{' '}
                      {item.isRateWithGST ? '(with GST)' : '(without GST)'}
                    </div>
                  </div>
                  <div className="flex justify-between pt-2 mt-2 text-sm font-medium border-t border-[#E5E7EB]">
                    <span>Total:</span>
                    <span>₹{item.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex mt-3 space-x-2">
                    <button onClick={() => handleDownloadPdf(item)} className="flex items-center justify-center flex-1 py-2 text-sm font-medium text-[#1A263B] bg-[#F0F2F5] rounded-lg hover:bg-[#E5E7EB] transition-colors">
                      <DownloadIcon size={14} className="mr-1" />
                      PDF
                    </button>
                    <button onClick={() => handleShareWhatsapp(item)} className="flex items-center justify-center flex-1 py-2 text-sm font-medium text-white bg-[#25D366] rounded-lg hover:bg-opacity-90 transition-colors">
                      <Share2Icon size={14} className="mr-1" />
                      WhatsApp
                    </button>
                  </div>
                </div>)}
            </div>}
        </div>
        {items.length > 0 && <div className="p-4 border-t border-[#E5E7EB] bg-[#F9FAFB]">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#7A8899]">Total Weight:</span>
                <span className="font-medium">{totalWeight.toFixed(2)} kg</span>
              </div>
              <div className="flex justify-between pt-2 mt-2 border-t border-[#E5E7EB]">
                <span className="font-medium text-[#1A263B]">Grand Total:</span>
                <span className="text-lg font-bold text-[#1A263B]">
                  ₹{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
            <button onClick={onPlaceOrder} className="w-full py-3 mt-4 font-medium text-white transition-colors rounded-lg bg-[#3BAF7A] hover:bg-[#2F9466] shadow-sm">
              Place Order
            </button>
          </div>}
      </div>
    </div>;
}