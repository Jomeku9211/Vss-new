import React from 'react';

interface OrderSummaryProps {
  clientDetails: {
    clientName: string;
    firmName: string;
    email: string;
    address: string;
    phone: string;
    city: string;
    deliveryDate: string;
  };
  cart: any[];
}

export function OrderSummary({
  clientDetails,
  cart
}: OrderSummaryProps) {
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
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm sticky top-6">
      <div className="border-b border-gray-100 px-4 py-3">
        <h2 className="font-semibold text-[#1A263B]">Order Summary</h2>
      </div>
      <div className="p-4">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-[#7A8899] mb-2">
              Client Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#7A8899]">Client:</span>
                <span className="text-[#1A263B] font-medium">
                  {clientDetails.clientName || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A8899]">Firm:</span>
                <span className="text-[#1A263B]">
                  {clientDetails.firmName || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A8899]">City:</span>
                <span className="text-[#1A263B]">
                  {clientDetails.city || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A8899]">Delivery:</span>
                <span className="text-[#1A263B]">
                  {clientDetails.deliveryDate || '-'}
                </span>
              </div>
            </div>
          </div>
          {cart.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-[#7A8899] mb-2">
                Order Details
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#7A8899]">Items:</span>
                  <span className="text-[#1A263B]">{cart.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A8899]">Total Weight:</span>
                  <span className="text-[#1A263B]">
                    {calculateTotalWeight().toFixed(2)} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A8899]">Subtotal:</span>
                  <span className="text-[#1A263B]">
                    ₹{calculateSubtotal().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A8899]">GST (18%):</span>
                  <span className="text-[#1A263B]">
                    ₹{calculateGST().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-100">
                  <span className="text-[#1A263B] font-medium">Total:</span>
                  <span className="text-[#1A263B] font-medium">
                    ₹{calculateTotal().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        {cart.length > 0 && (
          <div className="mt-6 space-y-2">
            <button className="w-full bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm">
              Submit Order
            </button>
            <button className="w-full bg-white text-[#1A263B] border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-lg font-medium transition-colors">
              Save as Draft
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
