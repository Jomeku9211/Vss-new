import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { mpCities } from '../utils/mpCities';
import { ProductSelection } from './ProductSelection';
import { OrderSummary } from './OrderSummary';
import { CartPreview } from './CartPreview';
export function CreateOrderPage() {
  const [clientDetails, setClientDetails] = useState({
    clientName: '',
    firmName: '',
    email: '',
    address: '',
    phone: '',
    city: '',
    deliveryDate: ''
  });
  const [cart, setCart] = useState([]);
  const handleClientDetailsChange = e => {
    const {
      name,
      value
    } = e.target;
    setClientDetails(prev => ({
      ...prev,
      [name]: value
    }));
    // In a real app, we would implement auto-save with debounce here
  };
  const handleAddToCart = product => {
    setCart(prev => [...prev, product]);
  };
  return <div className="p-6">
      <h1 className="text-2xl font-bold text-[#1A263B] mb-1">Create Order</h1>
      <p className="text-[#7A8899] mb-6">
        Fill in the details to create a new order
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Order Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Details Form */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-[#1A263B]">Client Details</h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="clientName" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Client Name*
                </label>
                <input type="text" id="clientName" name="clientName" value={clientDetails.clientName} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" placeholder="Enter client name" />
              </div>
              <div>
                <label htmlFor="firmName" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Firm Name*
                </label>
                <input type="text" id="firmName" name="firmName" value={clientDetails.firmName} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" placeholder="Enter firm name" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Email
                </label>
                <input type="email" id="email" name="email" value={clientDetails.email} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" placeholder="Enter email address" />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Phone*
                </label>
                <input type="tel" id="phone" name="phone" value={clientDetails.phone} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" placeholder="Enter phone number" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="address" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Address
                </label>
                <input type="text" id="address" name="address" value={clientDetails.address} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" placeholder="Enter full address" />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-[#1A263B] mb-1">
                  City*
                </label>
                <select id="city" name="city" value={clientDetails.city} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white">
                  <option value="">Select city</option>
                  {mpCities.map(city => <option key={city} value={city}>
                      {city}
                    </option>)}
                </select>
              </div>
              <div>
                <label htmlFor="deliveryDate" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Delivery Date*
                </label>
                <div className="relative">
                  <input type="date" id="deliveryDate" name="deliveryDate" value={clientDetails.deliveryDate} onChange={handleClientDetailsChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
            </div>
          </div>
          {/* Product Selection */}
          <ProductSelection onAddToCart={handleAddToCart} />
          {/* Cart Preview */}
          <CartPreview cart={cart} />
        </div>
        {/* Right Panel - Order Summary */}
        <div className="lg:col-span-1">
          <OrderSummary clientDetails={clientDetails} cart={cart} />
        </div>
      </div>
    </div>;
}