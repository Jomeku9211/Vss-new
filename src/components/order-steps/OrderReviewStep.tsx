import React from 'react';
import { ArrowLeft, CheckCircle, User, Building2, Package, Calendar, MapPin, Phone, Mail, Download } from 'lucide-react';
import { PDFGenerator, OrderPDFData } from '../../lib/pdfGenerator';

interface OrderReviewStepProps {
  clientDetails: any;
  cart: any[];
  selectedCategory: string;
  orderId?: string;
  onPrevious: () => void;
  onSubmit: () => void;
  submitting: boolean;
}

export function OrderReviewStep({
  clientDetails,
  cart,
  selectedCategory,
  orderId,
  onPrevious,
  onSubmit,
  submitting
}: OrderReviewStepProps) {
  const calculateTotalAmount = () => {
    return cart.reduce((sum, item) => sum + (item.totalAmountWithGST || item.totalAmount || 0), 0);
  };

  const calculateTotalAmountWithoutGST = () => {
    return cart.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  };

  const calculateTotalWeight = () => {
    return cart.reduce((sum, item) => sum + (item.totalWeight || 0), 0);
  };

  const generatePDF = async () => {
    // Prefer pixel-perfect capture of the review UI into A4
    try {
      const root = document.querySelector('#order-review-print-root') as HTMLElement | null;
      if (root) {
        await PDFGenerator.generateFromElementA4(root, `Order_${orderId || Date.now()}.pdf`);
        return;
      }
    } catch {}

    const pdfData: OrderPDFData = {
      orderId: orderId || `ORD-${Date.now()}`,
      orderDate: new Date().toLocaleDateString(),
      clientDetails: {
        clientName: clientDetails.clientName,
        firmName: clientDetails.firmName,
        email: clientDetails.email,
        phone: clientDetails.phone,
        address: clientDetails.address,
        city: clientDetails.city,
        deliveryDate: clientDetails.deliveryDate
      },
      products: cart.map(item => ({
        category: selectedCategory,
        company: item.company,
        grade: item.grade,
        color: item.color,
        coating: item.coating,
        temper: item.temper,
        guardFilm: item.guardFilm,
        thickness: item.thickness,
        width: item.width,
        length: item.length,
        pieces: item.pieces,
        totalWeight: item.totalWeight,
        rate: item.rate,
        includeGST: item.includeGST,
        totalAmount: item.totalAmount,
        totalAmountWithGST: item.totalAmountWithGST
      })),
      totalWeight: calculateTotalWeight(),
      totalAmount: cart.reduce((sum, item) => sum + (item.totalAmount || 0), 0),
      totalAmountWithGST: calculateTotalAmount(),
      status: 'pending_approval'
    };

    PDFGenerator.generateOrderPDF(pdfData);
  };

  return (
    <div id="order-review-print-root" className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Review Order</h1>
        <p className="text-gray-600">Step 4: Review your order details before submitting</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Client Details */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            Client Information
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-gray-500" />
              <div>
                <div className="font-medium text-gray-900">{clientDetails.clientName}</div>
                <div className="text-sm text-gray-600">{clientDetails.firmName}</div>
              </div>
            </div>
            
            {clientDetails.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">{clientDetails.email}</span>
              </div>
            )}
            
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">{clientDetails.phone}</span>
            </div>
            
            {clientDetails.address && (
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">{clientDetails.address}</span>
              </div>
            )}
            
            <div className="flex items-center gap-3">
              <Building2 className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">{clientDetails.city}</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">
                Delivery: {new Date(clientDetails.deliveryDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Order Summary
          </h2>
          
          <div className="space-y-4">
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="font-medium text-sm text-gray-800">
                    {item.category} - {item.company} - {item.grade}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {item.thickness}mm × {item.width}mm × {item.lengthEntries?.length || 0} lengths
                  </div>
                  <div className="text-xs text-gray-600">
                    Color: {item.color} | Coating: {item.coating} | Temper: {item.temper}
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-2">
                    <span>Weight: {item.totalWeight?.toFixed(2) || '0.00'} kg</span>
                    <span>Amount: ₹{(item.totalAmountWithGST || item.totalAmount || 0).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="pt-4 border-t border-gray-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Weight:</span>
                <span className="font-medium">{calculateTotalWeight().toFixed(2)} kg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Products:</span>
                <span className="font-medium">{cart.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Amount (without GST):</span>
                <span className="font-medium">₹{calculateTotalAmountWithoutGST().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-gray-200">
                <span>Total Amount (with GST):</span>
                <span className="text-blue-600">₹{calculateTotalAmount().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Download Section */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Download Order PDF</h3>
            <p className="text-gray-600 text-sm">
              Generate a detailed PDF with all order information for records and approval
            </p>
          </div>
          <button
            onClick={generatePDF}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-8 flex justify-between">
        <button
          onClick={onPrevious}
          className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>
        
        <button
          onClick={onSubmit}
          disabled={submitting || cart.length === 0}
          className={`flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors ${
            submitting || cart.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Submit Order
            </>
          )}
        </button>
      </div>
    </div>
  );
}
