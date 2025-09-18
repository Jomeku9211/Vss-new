import React, { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { ProductDetailsForm } from './ProductDetailsForm';
const productCategories = [{
  id: 'hr_sheet',
  name: 'HR SHEET'
}, {
  id: 'hr_coil',
  name: 'HR COIL'
}, {
  id: 'cr_sheet',
  name: 'CR SHEET'
}, {
  id: 'cr_coil',
  name: 'CR COIL'
}, {
  id: 'gp_coil',
  name: 'GP COIL'
}, {
  id: 'color_coil',
  name: 'COLOR COIL'
}, {
  id: 'gc_sheet',
  name: 'GC SHEET'
}, {
  id: 'gc_coil',
  name: 'GC COIL'
}, {
  id: 'profile_sheet',
  name: 'PROFILE SHEET'
}, {
  id: 'gp_sheet',
  name: 'GP SHEET'
}, {
  id: 'cp_sheet',
  name: 'CP SHEET'
}, {
  id: 'cp_coil',
  name: 'CP COIL'
}];
export function ProductSelection({
  onAddToCart
}) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [productDetails, setProductDetails] = useState({
    company: '',
    grade: '',
    color: '',
    coating: '',
    temper: '',
    guardFilm: '',
    thickness: '',
    width: '',
    length: '',
    pcs: '',
    rate: '',
    includeGST: false
  });
  const [isStockAvailable, setIsStockAvailable] = useState(null);
  const handleCategorySelect = categoryId => {
    setSelectedCategory(categoryId);
    // Reset product details when changing category
    setProductDetails({
      company: '',
      grade: '',
      color: '',
      coating: '',
      temper: '',
      guardFilm: '',
      thickness: '',
      width: '',
      length: '',
      pcs: '',
      rate: '',
      includeGST: false
    });
    setIsStockAvailable(null);
  };
  const handleDetailsChange = e => {
    const {
      name,
      value,
      type,
      checked
    } = e.target;
    setProductDetails(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Check stock availability after form is filled
    const formFilled = Object.values(productDetails).filter(val => typeof val === 'string').every(val => val !== '');
    if (formFilled) {
      // Mock stock validation - in a real app this would check against actual inventory
      const mockAvailability = Math.random() > 0.3; // 70% chance of being available
      setIsStockAvailable(mockAvailability);
    }
  };
  const calculateTotalWeight = () => {
    const {
      thickness,
      width,
      length,
      pcs
    } = productDetails;
    if (!thickness || !width || !length || !pcs) return 0;
    const t = parseFloat(thickness);
    const w = parseFloat(width);
    const l = parseFloat(length);
    const p = parseInt(pcs);
    // Weight calculation formula (simplified)
    return t * w * l * 7.85 / 1000000 * p;
  };
  const calculateTotalAmount = () => {
    const weight = calculateTotalWeight();
    const rate = parseFloat(productDetails.rate) || 0;
    const amount = weight * rate;
    if (productDetails.includeGST) {
      return amount; // GST already included
    } else {
      return amount * 1.18; // Add 18% GST
    }
  };
  const handleAddToCart = () => {
    if (!isStockAvailable) return;
    const productToAdd = {
      category: productCategories.find(cat => cat.id === selectedCategory).name,
      ...productDetails,
      totalWeight: calculateTotalWeight(),
      totalAmount: calculateTotalAmount()
    };
    onAddToCart(productToAdd);
    // Reset form after adding to cart
    setSelectedCategory(null);
    setProductDetails({
      company: '',
      grade: '',
      color: '',
      coating: '',
      temper: '',
      guardFilm: '',
      thickness: '',
      width: '',
      length: '',
      pcs: '',
      rate: '',
      includeGST: false
    });
    setIsStockAvailable(null);
  };
  return <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-4 py-3">
        <h2 className="font-semibold text-[#1A263B]">Product Selection</h2>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-[#7A8899] mb-3">
          Select Product Category
        </h3>
        {/* Radio button style product selection */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 bg-[#F5F7FA] p-4 rounded-lg">
          {productCategories.slice(0, 12).map(category => <div key={category.id} className="flex items-center">
              <input type="radio" id={category.id} name="productCategory" checked={selectedCategory === category.id} onChange={() => handleCategorySelect(category.id)} className="h-4 w-4 text-[#1A263B] border-gray-300 focus:ring-[#1A263B]" />
              <label htmlFor={category.id} className="ml-2 text-sm text-[#1A263B]">
                {category.name}
              </label>
            </div>)}
        </div>
        {selectedCategory && <div className="space-y-4">
            <ProductDetailsForm productDetails={productDetails} onChange={handleDetailsChange} totalWeight={calculateTotalWeight()} totalAmount={calculateTotalAmount()} />
            {isStockAvailable !== null && <div className={`flex items-center gap-2 ${isStockAvailable ? 'text-green-600' : 'text-red-600'}`}>
                {isStockAvailable ? <>
                    <CheckCircle size={18} />
                    <span className="font-medium">Stock Available</span>
                  </> : <>
                    <XCircle size={18} />
                    <span className="font-medium">Stock Not Available</span>
                  </>}
              </div>}
            <div className="pt-4 border-t border-gray-100">
              <button className={`px-4 py-2.5 rounded-lg font-medium ${isStockAvailable ? 'bg-[#3BAF7A] hover:bg-[#2F9466] text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`} onClick={handleAddToCart} disabled={!isStockAvailable}>
                Add to Cart
              </button>
            </div>
          </div>}
      </div>
    </div>;
}