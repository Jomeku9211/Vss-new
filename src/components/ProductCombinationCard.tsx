import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, CheckCircle, XCircle } from 'lucide-react';
import { StockService } from '../lib/stockService';
import { UnitConverter } from '../lib/unitConverter';


interface WidthEntry {
  id: string;
  width: string;
  unit: 'mm' | 'ft';
  feet?: string;
  inches?: string;
}

interface ProductCombination {
  id: string;
  thickness: string;
  thicknessUnit: 'mm' | 'ft';
  width: string;
  widthUnit: 'mm' | 'ft';
  widthEntries?: WidthEntry[];
  widthFeet?: string; // Feet for width when unit is 'ft'
  widthInches?: string; // Inches for width when unit is 'ft'
  length: string;
  lengthUnit: 'mm' | 'ft';
  lengthFeet?: string; // Feet for length when unit is 'ft'
  lengthInches?: string; // Inches for length when unit is 'ft'
  pieces: string;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  pricePerKg: number;
  rate: string;
  includeGST: boolean;
  isStockAvailable: boolean;
  stockMessage: string;
}

interface ProductCombinationCardProps {
  combination: ProductCombination;
  onUpdate: (combination: ProductCombination) => void;
  onAddToCart: (combination: ProductCombination) => void;
  productCategory: string;
  productDetails: any;
  cart: any[];
}

export function ProductCombinationCard({
  combination,
  onUpdate,
  onAddToCart,
  productCategory,
  productDetails,
  cart
}: ProductCombinationCardProps) {
  const [isCheckingStock, setIsCheckingStock] = useState(false);

  // Check stock availability when all 4 fields are filled (thickness, width, length, pieces)
  useEffect(() => {
    if (productDetails.company && productDetails.grade && productDetails.color && 
        productDetails.coating && productDetails.temper && productDetails.guardFilm &&
        combination.thickness && (combination.width || combination.widthFeet) && 
        (combination.length || combination.lengthFeet) && combination.pieces) {
      checkStockAvailability(combination);
    }
  }, [productDetails, combination.thickness, combination.width, combination.widthFeet, 
      combination.length, combination.lengthFeet, combination.pieces, cart]);

  const addWidthEntry = () => {
    const newEntry: WidthEntry = {
      id: Date.now().toString(),
      width: '',
      unit: 'mm'
    };
    
    const updatedCombination = {
      ...combination,
      widthEntries: [...(combination.widthEntries || []), newEntry]
    };
    
    onUpdate(updatedCombination);
  };

  const removeWidthEntry = (entryId: string) => {
    const updatedCombination = {
      ...combination,
      widthEntries: (combination.widthEntries || []).filter((entry: WidthEntry) => entry.id !== entryId)
    };
    
    onUpdate(updatedCombination);
  };

  // Length and pieces are now single fields, no need for add/remove functions

  const updateLength = (value: string, unit: 'mm' | 'ft') => {
    const updatedCombination = {
      ...combination,
      length: value,
      lengthUnit: unit
    };

    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;

    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateLengthFeet = (value: string) => {
    const updatedCombination = {
      ...combination,
      lengthFeet: value
    };

    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;

    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateLengthInches = (value: string) => {
    const updatedCombination = {
      ...combination,
      lengthInches: value
    };

    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;

    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updatePieces = (value: string) => {
    // Clamp to minimum 1
    const parsed = parseInt(value || '1', 10);
    const clamped = isNaN(parsed) || parsed < 1 ? 1 : parsed;
    const updatedCombination = {
      ...combination,
      pieces: String(clamped)
    };

    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;

    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateThickness = (value: string, unit: 'mm' | 'ft') => {
    const updatedCombination = {
      ...combination,
      thickness: value,
      thicknessUnit: unit
    };
    
    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;
    
    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateWidth = (value: string, unit: 'mm' | 'ft') => {
    const updatedCombination = {
      ...combination,
      width: value,
      widthUnit: unit
    };
    
    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;
    
    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateWidthFeet = (value: string) => {
    const updatedCombination = {
      ...combination,
      widthFeet: value
    };
    
    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;
    
    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateWidthInches = (value: string) => {
    const updatedCombination = {
      ...combination,
      widthInches: value
    };
    
    // Calculate weight immediately
    const totalWeight = calculateTotalWeightForCombination(updatedCombination);
    updatedCombination.totalWeight = totalWeight;
    
    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };

  const updateWidthEntry = (entryId: string, field: keyof WidthEntry, value: string) => {
    const updatedCombination = {
      ...combination,
      widthEntries: (combination.widthEntries || []).map((entry: WidthEntry) =>
        entry.id === entryId ? { ...entry, [field]: value } : entry
      )
    };
    
    onUpdate(updatedCombination);
    checkStockAvailability(updatedCombination);
  };


  const updateRate = (value: string) => {
    // Prevent negative values
    const numericValue = parseFloat(value);
    if (numericValue < 0) {
      return; // Don't update if negative
    }
    
    const updatedCombination = {
      ...combination,
      rate: value
    };
    
    onUpdate(updatedCombination);
    calculateAmounts(updatedCombination);
  };

  const updateGST = (includeGST: boolean) => {
    const updatedCombination = {
      ...combination,
      includeGST
    };
    
    onUpdate(updatedCombination);
    calculateAmounts(updatedCombination);
  };

  const checkStockAvailability = async (combo: ProductCombination) => {
    if (!combo.thickness || (!combo.width && !combo.widthFeet) || 
        (!combo.length && !combo.lengthFeet) || !combo.pieces) {
      return;
    }

    setIsCheckingStock(true);
    try {
      // Calculate total weight for this combination
      const totalWeight = calculateTotalWeightForCombination(combo);

      // Calculate total weight already in cart for the same product
      const cartWeightForSameProduct = cart.reduce((total, item) => {
        // Check if this cart item matches the same product specifications
        if (item.category === productCategory &&
            item.company === productDetails.company &&
            item.grade === productDetails.grade &&
            item.color === productDetails.color &&
            item.coating === productDetails.coating &&
            item.temper === productDetails.temper &&
            item.guardFilm === productDetails.guardFilm &&
            item.thickness === combo.thickness &&
            item.width === combo.width &&
            item.widthUnit === combo.widthUnit &&
            item.widthFeet === combo.widthFeet &&
            item.widthInches === combo.widthInches) {
          return total + (item.totalWeight || 0);
        }
        return total;
      }, 0);

      // Total weight needed (current combination + already in cart)
      const totalWeightNeeded = totalWeight + cartWeightForSameProduct;

      // Use the new flexible stock availability check with total weight needed
      const thicknessInMm = UnitConverter.parseDimensionInput(combo.thickness, combo.thicknessUnit);
      const widthInMm = UnitConverter.parseDimensionInput(combo.width, combo.widthUnit, combo.widthFeet, combo.widthInches);
      const result = await StockService.checkProductConfigurationAvailability(
        productCategory,
        productDetails.company,
        productDetails.grade,
        productDetails.color,
        productDetails.coating,
        productDetails.temper,
        productDetails.guardFilm,
        thicknessInMm,
        widthInMm,
        totalWeightNeeded
      );
      
      const updatedCombination = {
        ...combo,
        totalWeight,
        pricePerKg: result.availableStock?.pricePerKg || 0,
        stockId: (result.availableStock as any)?.id,
        isStockAvailable: result.isAvailable,
        stockMessage: result.isAvailable 
          ? `Stock available (${cartWeightForSameProduct > 0 ? `${cartWeightForSameProduct}kg already in cart, ` : ''}${totalWeight}kg needed)`
          : `Insufficient stock (${cartWeightForSameProduct > 0 ? `${cartWeightForSameProduct}kg already in cart, ` : ''}${totalWeight}kg needed)`
      };
      
      onUpdate(updatedCombination);
      calculateAmounts(updatedCombination);
    } catch (error) {
      console.error('Error checking stock:', error);
    } finally {
      setIsCheckingStock(false);
    }
  };

  const calculateAmounts = (combo: ProductCombination) => {
    const rate = parseFloat(combo.rate) || combo.pricePerKg || 0;
    const baseAmount = combo.totalWeight * rate; // Amount without GST
    const totalAmountWithGST = baseAmount * 1.18; // Amount with 18% GST
    
    const updatedCombination = {
      ...combo,
      totalAmount: baseAmount, // Always store base amount without GST
      totalAmountWithGST: totalAmountWithGST // Always store amount with GST
    };
    
    onUpdate(updatedCombination);
  };

  // Removed convertToMm - now using UnitConverter

  const calculateTotalWeightForCombination = (combo: ProductCombination) => {
    if (!combo.pieces) return 0;
    
    // Convert thickness to mm
    const thicknessInMm = UnitConverter.parseDimensionInput(
      combo.thickness,
      combo.thicknessUnit
    );
    
    // Convert width to mm
    const widthInMm = UnitConverter.parseDimensionInput(
      combo.width,
      combo.widthUnit,
      combo.widthFeet,
      combo.widthInches
    );
    
    // Convert length to mm
    const lengthInMm = UnitConverter.parseDimensionInput(
      combo.length,
      combo.lengthUnit,
      combo.lengthFeet,
      combo.lengthInches
    );
    
    const weight = StockService.calculateWeight(
      thicknessInMm,
      widthInMm,
      lengthInMm,
      parseInt(combo.pieces)
    );
    
    return weight;
  };

  const calculateTotalWeight = () => {
    return calculateTotalWeightForCombination(combination);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800">
          Product Combination
        </h3>
      </div>

      {/* Width and Thickness in same row - matching Length & Pieces pattern */}
      <div className="mb-6">
        <div className="flex gap-3 items-end">
          {/* Width Unit Selector - First */}
          <div className="w-20">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Width Unit
            </label>
            <select
              value={combination.widthUnit}
              onChange={(e) => updateWidth(combination.width, e.target.value as 'mm' | 'ft')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mm">mm</option>
              <option value="ft">ft</option>
            </select>
          </div>

          {/* Width Inputs */}
          {combination.widthUnit === 'ft' ? (
            // Feet and Inches inputs for width
            <>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">Feet</label>
                <input
                  type="number"
                  step="0.1"
                  value={combination.widthFeet || ''}
                  onChange={(e) => updateWidthFeet(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Feet"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">Inches</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="12"
                  value={combination.widthInches === '0' ? '' : combination.widthInches || ''}
                  onChange={(e) => updateWidthInches(e.target.value || '0')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>
            </>
          ) : (
            // MM input for width
            <div className="flex-1">
              <input
                type="number"
                step="0.1"
                value={combination.width}
                onChange={(e) => updateWidth(e.target.value, 'mm')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter width"
              />
            </div>
          )}

          {/* Thickness - Always mm - Second */}
          <div className="w-20">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Thickness Unit
            </label>
            <div className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-center text-gray-500 text-sm">
              mm
            </div>
          </div>
          <div className="flex-1">
            <input
              type="number"
              step="0.1"
              value={combination.thickness}
              onChange={(e) => updateThickness(e.target.value, 'mm')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter thickness"
            />
          </div>
        </div>
      </div>


      {/* Length & Pieces - Single Entry */}
      <div className="mb-6">
        <h4 className="text-md font-medium text-gray-700 mb-3">Length & Pieces</h4>
        <div className="flex gap-3 items-end p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="w-20">
            <label className="block text-xs text-gray-600 mb-1">Unit</label>
            <select
              value={combination.lengthUnit}
              onChange={(e) => updateLength(combination.length, e.target.value as 'mm' | 'ft')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mm">mm</option>
              <option value="ft">ft</option>
            </select>
          </div>
          {combination.lengthUnit === 'ft' ? (
            // Feet and Inches inputs
            <>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">Feet</label>
                <input
                  type="number"
                  step="0.1"
                  value={combination.lengthFeet || ''}
                  onChange={(e) => updateLengthFeet(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Feet"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">Inches</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="12"
                  value={combination.lengthInches === '0' ? '' : combination.lengthInches || ''}
                  onChange={(e) => updateLengthInches(e.target.value || '0')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>
            </>
          ) : (
            // MM input
            <div className="flex-1">
              <label className="block text-xs text-gray-600 mb-1">Length</label>
              <input
                type="number"
                step="0.1"
                value={combination.length}
                onChange={(e) => updateLength(e.target.value, 'mm')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter length"
              />
            </div>
          )}
          <div className="flex-1">
            <label className="block text-xs text-gray-600 mb-1">Pieces</label>
            <input
              type="number"
              min={1}
              value={combination.pieces}
              onChange={(e) => updatePieces(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Pieces"
            />
          </div>
        </div>
      </div>

      {/* Rate */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Rate (per kg)
        </label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={combination.rate}
          onChange={(e) => updateRate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter rate"
        />
      </div>

      {/* Stock Availability Status */}
      <div className="mb-4">
        {combination.stockMessage && (
          <div className={`p-3 rounded-md flex items-center gap-2 ${
            combination.isStockAvailable 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {combination.isStockAvailable ? (
              <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white"></div>
              </div>
            ) : (
              <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white"></div>
              </div>
            )}
            <span className="text-sm font-medium">{combination.stockMessage}</span>
          </div>
        )}
      </div>

      {/* Total Weight */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
        <div className="text-center">
          <div className="text-sm text-gray-600 font-medium">Total Weight</div>
          <div className="text-2xl font-bold text-gray-800">{calculateTotalWeight().toFixed(2)} kg</div>
        </div>
      </div>

      {/* Amount Calculations */}
      {combination.rate && parseFloat(combination.rate) > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="text-center">
            <div className="text-sm text-blue-600 font-medium mb-2">Amount Calculation</div>
            
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Without GST:</span>
                <span className="text-lg font-semibold text-gray-800">
                  ₹{combination.totalAmount?.toFixed(2) || '0.00'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">With GST (18%):</span>
                <span className="text-lg font-semibold text-blue-600">
                  ₹{combination.totalAmountWithGST?.toFixed(2) || '0.00'}
                </span>
              </div>
              <div className="border-t border-blue-200 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-blue-700">GST Amount:</span>
                  <span className="text-sm font-medium text-blue-700">
                    ₹{((combination.totalAmountWithGST || 0) - (combination.totalAmount || 0)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add to Cart Buttons */}
      {(() => {
        const hasValidLengthAndPieces = combination.pieces && combination.pieces !== '' && 
          (combination.length || (combination.lengthFeet && combination.lengthFeet !== ''));
        const hasValidDimensions = combination.thickness && combination.thickness !== '' && 
          (combination.width || (combination.widthFeet && combination.widthFeet !== ''));
        const hasValidRate = !!combination.rate && parseFloat(combination.rate) > 0;
        const isAllFieldsFilled = hasValidLengthAndPieces && hasValidDimensions && hasValidRate;
        
        const handleAddWithoutGST = () => {
          const updatedCombination = { 
            ...combination, 
            includeGST: false,
            category: productCategory,
            company: productDetails.company,
            grade: productDetails.grade,
            color: productDetails.color,
            coating: productDetails.coating,
            temper: productDetails.temper,
            guardFilm: productDetails.guardFilm
          };
          onAddToCart(updatedCombination);
        };
        
        const handleAddWithGST = () => {
          const updatedCombination = { 
            ...combination, 
            includeGST: true,
            category: productCategory,
            company: productDetails.company,
            grade: productDetails.grade,
            color: productDetails.color,
            coating: productDetails.coating,
            temper: productDetails.temper,
            guardFilm: productDetails.guardFilm
          };
          onAddToCart(updatedCombination);
        };
        
        return (
          <div className="flex gap-2">
            <button
              onClick={handleAddWithoutGST}
              disabled={!isAllFieldsFilled}
              className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                isAllFieldsFilled
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isAllFieldsFilled ? 'Add Without GST' : 'Fill all fields (incl. Rate)'}
            </button>
            <button
              onClick={handleAddWithGST}
              disabled={!isAllFieldsFilled}
              className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                isAllFieldsFilled
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isAllFieldsFilled ? 'Add With GST' : 'Fill all fields (incl. Rate)'}
            </button>
          </div>
        );
      })()}
    </div>
  );
}