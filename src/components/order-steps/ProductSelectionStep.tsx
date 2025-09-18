import React, { useState, useEffect } from 'react';
import { Package, ArrowLeft, ArrowRight, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { StockService } from '../../lib/stockService';

interface ProductDetails {
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
}

interface ProductSelectionStepProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  productDetails: ProductDetails;
  onProductDetailsChange: (field: keyof ProductDetails, value: string) => void;
  onNext: () => void;
  onPrevious: () => void;
}

const PRODUCT_CATEGORIES = [
  { id: 'HR Sheet', name: 'HR SHEET', description: 'Hot Rolled Steel Sheets' },
  { id: 'HR Coil', name: 'HR COIL', description: 'Hot Rolled Steel Coils' },
  { id: 'CR Sheet', name: 'CR SHEET', description: 'Cold Rolled Steel Sheets' },
  { id: 'CR Coil', name: 'CR COIL', description: 'Cold Rolled Steel Coils' },
  { id: 'GP Coil', name: 'GP COIL', description: 'Galvanized Plain Coils' },
  { id: 'Color Coil', name: 'COLOR COIL', description: 'Color Coated Coils' },
  { id: 'GC Sheet', name: 'GC SHEET', description: 'Galvanized Corrugated Sheets' },
  { id: 'GC Coil', name: 'GC COIL', description: 'Galvanized Corrugated Coils' },
  { id: 'Profile Sheet', name: 'PROFILE SHEET', description: 'Profile Steel Sheets' },
  { id: 'GP Sheet', name: 'GP SHEET', description: 'Galvanized Plain Sheets' },
  { id: 'CP Sheet', name: 'CP SHEET', description: 'Color Painted Sheets' },
  { id: 'CP Coil', name: 'CP COIL', description: 'Color Painted Coils' }
];

export function ProductSelectionStep({
  selectedCategory,
  onCategorySelect,
  productDetails,
  onProductDetailsChange,
  onNext,
  onPrevious
}: ProductSelectionStepProps) {
  const [stockAvailability, setStockAvailability] = useState<Record<string, { isAvailable: boolean; message: string; checking: boolean }>>({});
  const [checkingStock, setCheckingStock] = useState(false);

  const isFormValid = selectedCategory && 
    productDetails.company && 
    productDetails.grade && 
    productDetails.color && 
    productDetails.coating && 
    productDetails.temper && 
    productDetails.guardFilm;

  // Check if stock is available for the current product
  const getCurrentStockInfo = () => {
    if (!isFormValid) return null;
    const productKey = `${selectedCategory}|${productDetails.company}|${productDetails.grade}|${productDetails.color}|${productDetails.coating}|${productDetails.temper}|${productDetails.guardFilm}`;
    return stockAvailability[productKey];
  };

  const currentStockInfo = getCurrentStockInfo();
  const isStockAvailable = currentStockInfo ? currentStockInfo.isAvailable : false;
  const isStockChecked = currentStockInfo && !currentStockInfo.checking;
  const canProceed = isFormValid && isStockChecked && isStockAvailable;

  // Check stock availability when product details change
  useEffect(() => {
    if (selectedCategory && productDetails.company && productDetails.grade && productDetails.color && 
        productDetails.coating && productDetails.temper && productDetails.guardFilm) {
      checkStockAvailability();
    }
  }, [selectedCategory, productDetails]);

  const checkStockAvailability = async () => {
    if (!selectedCategory || !productDetails.company || !productDetails.grade || 
        !productDetails.color || !productDetails.coating || !productDetails.temper || !productDetails.guardFilm) {
      return;
    }

    setCheckingStock(true);
    const productKey = `${selectedCategory}|${productDetails.company}|${productDetails.grade}|${productDetails.color}|${productDetails.coating}|${productDetails.temper}|${productDetails.guardFilm}`;
    
    try {
      // Use the new method that only checks product category and details (no dimensions)
      const stockCheck = await StockService.checkProductCategoryAvailability(
        selectedCategory,
        productDetails.company,
        productDetails.grade,
        productDetails.color,
        productDetails.coating,
        productDetails.temper,
        productDetails.guardFilm
      );
      
      setStockAvailability(prev => ({
        ...prev,
        [productKey]: {
          isAvailable: stockCheck.isAvailable,
          message: stockCheck.message,
          checking: false
        }
      }));
    } catch (error) {
      console.error('Stock check error:', error);
      setStockAvailability(prev => ({
        ...prev,
        [productKey]: {
          isAvailable: false,
          message: 'Error checking stock availability',
          checking: false
        }
      }));
    } finally {
      setCheckingStock(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Select Product & Details</h1>
        <p className="text-gray-600">Step 2: Choose product category and fill in product details</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side - Product Categories */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Product Categories</h2>
          <div className="grid grid-cols-2 gap-4">
            {PRODUCT_CATEGORIES.map((category) => (
              <div
                key={category.id}
                onClick={() => onCategorySelect(category.id)}
                className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 relative ${
                  selectedCategory === category.id
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm'
                }`}
              >
                <div className="text-center">
                  <div className="w-8 h-8 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                    <Package className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1">
                    {category.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {category.description}
                  </p>
                </div>
                
                {/* Stock availability indicator for category */}
                {selectedCategory === category.id && isFormValid && (() => {
                  const productKey = `${selectedCategory}|${productDetails.company}|${productDetails.grade}|${productDetails.color}|${productDetails.coating}|${productDetails.temper}|${productDetails.guardFilm}`;
                  const stockInfo = stockAvailability[productKey];
                  
                  if (stockInfo) {
                    return (
                      <div className="absolute top-2 right-2">
                        {stockInfo.isAvailable ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Product Details Form */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Product Details</h2>
          {selectedCategory ? (
            <div className="space-y-4">
              {/* Stock Availability Indicator */}
              {isFormValid && (
                <div className={`mb-6 p-4 rounded-lg border ${
                  currentStockInfo?.isAvailable 
                    ? 'border-green-200 bg-green-50' 
                    : currentStockInfo && !currentStockInfo.isAvailable 
                      ? 'border-red-200 bg-red-50' 
                      : 'border-gray-200 bg-gray-50'
                }`}>
                  {checkingStock || (currentStockInfo && currentStockInfo.checking) ? (
                    <div className="flex items-center gap-3 text-blue-600">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      <span className="font-medium">Checking stock availability...</span>
                    </div>
                  ) : currentStockInfo ? (
                    currentStockInfo.isAvailable ? (
                      <div className="flex items-center gap-3 text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        <div>
                          <span className="font-medium">✅ Stock Available</span>
                          <p className="text-sm text-green-500">{currentStockInfo.message}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-red-600">
                        <XCircle className="w-5 h-5" />
                        <div>
                          <span className="font-medium">❌ Stock Not Available</span>
                          <p className="text-sm text-red-500">{currentStockInfo.message}</p>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="flex items-center gap-3 text-gray-500">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">Fill all details to check stock availability</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company
                  </label>
                  <select
                    value={productDetails.company || ''}
                    onChange={(e) => onProductDetailsChange('company', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Company</option>
                    {['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'].map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade
                  </label>
                  <select
                    value={productDetails.grade || ''}
                    onChange={(e) => onProductDetailsChange('grade', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Grade</option>
                    {['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'].map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <select
                    value={productDetails.color || ''}
                    onChange={(e) => onProductDetailsChange('color', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Color</option>
                    {['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'].map(color => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Coating
                  </label>
                  <select
                    value={productDetails.coating || ''}
                    onChange={(e) => onProductDetailsChange('coating', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Coating</option>
                    {['70', '80', '90', '100', '120', '150', '180'].map(coating => (
                      <option key={coating} value={coating}>{coating}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Temper
                  </label>
                  <select
                    value={productDetails.temper || ''}
                    onChange={(e) => onProductDetailsChange('temper', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Temper</option>
                    {['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'].map(temper => (
                      <option key={temper} value={temper}>{temper}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guard Film
                  </label>
                  <select
                    value={productDetails.guardFilm || ''}
                    onChange={(e) => onProductDetailsChange('guardFilm', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Guard Film</option>
                    {['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'].map(guardFilm => (
                      <option key={guardFilm} value={guardFilm}>{guardFilm}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">Select a product category to configure details</p>
            </div>
          )}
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
          onClick={onNext}
          disabled={!canProceed}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            canProceed
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {!isFormValid 
            ? 'Fill all details' 
            : !isStockChecked 
              ? 'Checking stock...' 
              : !isStockAvailable 
                ? 'Stock not available' 
                : 'Next: Configure Products'
          }
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
