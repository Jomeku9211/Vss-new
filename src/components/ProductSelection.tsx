import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ProductDetailsForm } from './ProductDetailsForm';
import { ProductCombinationCard } from './ProductCombinationCard';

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

interface ProductCombination {
  id: string;
  thickness: string;
  thicknessUnit: 'mm' | 'ft';
  widthEntries: Array<{
    id: string;
    width: string;
    unit: 'mm' | 'ft';
  }>;
  lengthEntries: Array<{
    id: string;
    length: string;
    pieces: string;
    unit: 'mm' | 'ft';
  }>;
  totalWeight: number;
  totalAmount: number;
  pricePerKg: number;
  rate: string;
  includeGST: boolean;
  isStockAvailable: boolean;
  stockMessage: string;
}

export function ProductSelection({
  onAddToCart
}: {
  onAddToCart: (product: any) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [productDetails, setProductDetails] = useState({
    company: '',
    grade: '',
    color: '',
    coating: '',
    temper: '',
    guardFilm: '',
    rate: '',
    includeGST: false
  });
  const [combinations, setCombinations] = useState<ProductCombination[]>([]);

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    // Reset product details when changing category
    setProductDetails({
      company: '',
      grade: '',
      color: '',
      coating: '',
      temper: '',
      guardFilm: '',
      rate: '',
      includeGST: false
    });
    setCombinations([]);
  };

  const handleDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const {
      name,
      value,
      type
    } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newDetails = {
      ...productDetails,
      [name]: type === 'checkbox' ? checked : value
    };
    
    setProductDetails(newDetails);
  };

  const addCombination = () => {
    const newCombination: ProductCombination = {
      id: Date.now().toString(),
      thickness: '',
      thicknessUnit: 'mm',
      widthEntries: [{
        id: Date.now().toString() + '_w1',
        width: '',
        unit: 'mm'
      }],
      lengthEntries: [{
        id: Date.now().toString() + '_l1',
        length: '',
        pieces: '',
        unit: 'mm'
      }],
      totalWeight: 0,
      totalAmount: 0,
      pricePerKg: 0,
      rate: '',
      includeGST: false,
      isStockAvailable: false,
      stockMessage: ''
    };
    
    setCombinations([...combinations, newCombination]);
  };

  const updateCombination = (combinationId: string, updatedCombination: ProductCombination) => {
    setCombinations(combinations.map(combo => 
      combo.id === combinationId ? updatedCombination : combo
    ));
  };

  const removeCombination = (combinationId: string) => {
    setCombinations(combinations.filter(combo => combo.id !== combinationId));
  };

  const handleAddToCart = (combination: ProductCombination) => {
    // Convert combination to cart item format
    const cartItem = {
      category: productCategories.find(cat => cat.id === selectedCategory)?.name || '',
      ...productDetails,
      thickness: combination.thickness,
      width: combination.width,
      lengthEntries: combination.lengthEntries,
      totalWeight: combination.totalWeight,
      totalAmount: combination.totalAmount,
      pricePerKg: combination.pricePerKg,
      unitPrice: combination.totalAmount,
      combinationId: combination.id
    };
    
    onAddToCart(cartItem);
  };

  const isFormComplete = () => {
    return productDetails.company && productDetails.grade && 
           productDetails.color && productDetails.coating && 
           productDetails.temper && productDetails.guardFilm;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-4">
        <h3 className="text-sm font-medium text-[#7A8899] mb-3">
          Select Product Category
        </h3>
        {/* Radio button style product selection */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 bg-[#F5F7FA] p-4 rounded-lg">
          {productCategories.slice(0, 12).map(category => (
            <div key={category.id} className="flex items-center">
              <input 
                type="radio" 
                id={category.id} 
                name="productCategory" 
                checked={selectedCategory === category.id} 
                onChange={() => handleCategorySelect(category.id)} 
                className="h-4 w-4 text-[#1A263B] border-gray-300 focus:ring-[#1A263B]" 
              />
              <label htmlFor={category.id} className="ml-2 text-sm text-[#1A263B]">
                {category.name}
              </label>
            </div>
          ))}
        </div>
        
        {selectedCategory && (
          <div className="space-y-4">
            <ProductDetailsForm 
              productDetails={productDetails} 
              onChange={handleDetailsChange} 
              totalWeight={0} 
              totalAmount={0} 
            />
            
            {/* Product Combinations */}
            {isFormComplete() && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Product Combinations
                  </h3>
                  <button
                    onClick={addCombination}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                  >
                    <Plus size={18} />
                    Add Combination
                  </button>
                </div>
                
                {combinations.map((combination) => (
                  <ProductCombinationCard
                    key={combination.id}
                    combination={combination}
                    onUpdate={(updated) => updateCombination(combination.id, updated)}
                    onRemove={() => removeCombination(combination.id)}
                    onAddToCart={handleAddToCart}
                    productCategory={productCategories.find(cat => cat.id === selectedCategory)?.name || ''}
                    productDetails={productDetails}
                  />
                ))}
                
                {combinations.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No combinations added yet.</p>
                    <p className="text-sm">Click "Add Combination" to start adding product dimensions.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}