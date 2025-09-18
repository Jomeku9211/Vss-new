import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, PlusCircleIcon, TrashIcon, ToggleLeftIcon, ToggleRightIcon } from 'lucide-react';
import { Client, CartItem, LengthEntry } from './MainApp';
import { v4 as uuidv4 } from 'uuid';
interface ProductDetailsProps {
  client: Client;
  category: string;
  onAddToCart: (item: CartItem) => void;
  onBack: () => void;
}
// Product options
const companies = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'];
const grades = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'];
const colors = ['REG', 'SP', 'TL', 'BLUE', 'WHITE', 'SECO RED', 'BRICK RED', 'YELLOW', 'DARK GREY', 'LIGHT GREY', 'ENVIR GREEN', 'ROYAL BLUE'];
const coatings = ['70', '80', '90', '100', '120', '150', '180'];
const tempers = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'];
const guardFilms = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'];
export function ProductDetails({
  client,
  category,
  onAddToCart,
  onBack
}: ProductDetailsProps) {
  const [company, setCompany] = useState('');
  const [grade, setGrade] = useState('');
  const [color, setColor] = useState('');
  const [coating, setCoating] = useState('');
  const [temper, setTemper] = useState('');
  const [guardFilm, setGuardFilm] = useState('');
  const [thickness, setThickness] = useState('');
  // Width state for mm
  const [widthValue, setWidthValue] = useState('');
  // Width state for ft & in
  const [widthFeet, setWidthFeet] = useState('0');
  const [widthInches, setWidthInches] = useState('0');
  const [widthUnit, setWidthUnit] = useState<'mm' | 'ftIn'>('mm');
  const [lengthEntries, setLengthEntries] = useState<LengthEntry[]>([{
    id: uuidv4(),
    length: '1',
    pieces: 1,
    unit: 'mm'
  }]);
  // Store feet and inches separately for each length entry
  const [lengthFeetInches, setLengthFeetInches] = useState<{
    [key: string]: {
      feet: string;
      inches: string;
    };
  }>({});
  const [ratePerKg, setRatePerKg] = useState(1); // Default to 1
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [dimensionsComplete, setDimensionsComplete] = useState(false);
  // Initialize feet and inches for new length entries
  useEffect(() => {
    const newFeetInches = {
      ...lengthFeetInches
    };
    lengthEntries.forEach(entry => {
      if (!newFeetInches[entry.id]) {
        newFeetInches[entry.id] = {
          feet: '0',
          inches: '0'
        };
      }
    });
    setLengthFeetInches(newFeetInches);
  }, [lengthEntries]);
  // Check if all required product specifications are filled
  useEffect(() => {
    const specificationsComplete = company && grade && color && coating && temper && guardFilm;
    if (specificationsComplete) {
      // Mock function to check availability
      const checkAvailability = () => {
        // In a real app, this would make an API call
        return Math.random() > 0.3; // 70% chance of being available
      };
      setIsAvailable(checkAvailability());
    } else {
      setIsAvailable(null);
    }
  }, [company, grade, color, coating, temper, guardFilm]);
  // Check if dimensions are complete to calculate pricing
  useEffect(() => {
    const dimensionsValid = thickness && widthValue && !lengthEntries.some(e => !e.length);
    setDimensionsComplete(dimensionsValid);
  }, [thickness, widthValue, lengthEntries]);
  const addLengthEntry = () => {
    const newId = uuidv4();
    setLengthEntries([...lengthEntries, {
      id: newId,
      length: '1',
      pieces: 1,
      unit: 'mm'
    }]);
    // Initialize feet and inches for the new entry
    setLengthFeetInches({
      ...lengthFeetInches,
      [newId]: {
        feet: '0',
        inches: '0'
      }
    });
  };
  const removeLengthEntry = (id: string) => {
    if (lengthEntries.length > 1) {
      setLengthEntries(lengthEntries.filter(entry => entry.id !== id));
      // Remove feet and inches for this entry
      const newFeetInches = {
        ...lengthFeetInches
      };
      delete newFeetInches[id];
      setLengthFeetInches(newFeetInches);
    }
  };
  const updateLengthEntry = (id: string, field: keyof LengthEntry, value: any) => {
    if (field === 'unit') {
      // When switching unit, update the length value appropriately
      const entry = lengthEntries.find(e => e.id === id);
      if (entry) {
        const newUnit = value as 'mm' | 'ftIn';
        let newLength = entry.length;
        if (newUnit === 'ftIn' && entry.unit === 'mm') {
          // Convert mm to feet (approximately)
          const mm = parseFloat(entry.length) || 0;
          const feet = Math.floor(mm / 304.8);
          const inches = Math.round(mm % 304.8 / 25.4);
          // Update feet and inches
          setLengthFeetInches({
            ...lengthFeetInches,
            [id]: {
              feet: feet.toString(),
              inches: inches.toString()
            }
          });
          // Store the combined value in length
          newLength = (feet + inches / 12).toString();
        } else if (newUnit === 'mm' && entry.unit === 'ftIn') {
          // Convert feet to mm
          const feetValue = parseFloat(lengthFeetInches[id]?.feet || '0');
          const inchesValue = parseFloat(lengthFeetInches[id]?.inches || '0');
          const totalInches = feetValue * 12 + inchesValue;
          const mm = Math.round(totalInches * 25.4);
          newLength = mm.toString();
        }
        setLengthEntries(lengthEntries.map(e => e.id === id ? {
          ...e,
          unit: newUnit,
          length: newLength
        } : e));
      }
    } else {
      setLengthEntries(lengthEntries.map(entry => entry.id === id ? {
        ...entry,
        [field]: value
      } : entry));
    }
  };
  // Handle feet and inches updates for length entries
  const updateLengthFeetInches = (id: string, field: 'feet' | 'inches', value: string) => {
    // Validate inches (0-11)
    if (field === 'inches') {
      let inchValue = parseInt(value) || 0;
      // Ensure inches is between 0 and 11
      if (inchValue < 0) inchValue = 0;
      if (inchValue > 11) inchValue = 11;
      value = inchValue.toString();
    }
    // Update the feet/inches state
    setLengthFeetInches({
      ...lengthFeetInches,
      [id]: {
        ...lengthFeetInches[id],
        [field]: value
      }
    });
    // Calculate the decimal feet value and update the length
    const feet = parseFloat(field === 'feet' ? value : lengthFeetInches[id]?.feet || '0') || 0;
    const inches = parseFloat(field === 'inches' ? value : lengthFeetInches[id]?.inches || '0') || 0;
    const decimalFeet = feet + inches / 12;
    // Update the length entry with the calculated value
    updateLengthEntry(id, 'length', decimalFeet.toString());
  };
  // Handle width feet and inches updates
  const updateWidthFeetInches = (field: 'feet' | 'inches', value: string) => {
    if (field === 'feet') {
      setWidthFeet(value);
    } else {
      // Validate inches (0-11)
      let inchValue = parseInt(value) || 0;
      if (inchValue < 0) inchValue = 0;
      if (inchValue > 11) inchValue = 11;
      setWidthInches(inchValue.toString());
    }
    // Calculate the decimal feet value and update the width
    const feet = parseFloat(field === 'feet' ? value : widthFeet) || 0;
    const inches = parseFloat(field === 'inches' ? value : widthInches) || 0;
    const decimalFeet = feet + inches / 12;
    setWidthValue(decimalFeet.toString());
  };
  // Toggle unit between mm and ft&in
  const toggleWidthUnit = () => {
    if (widthUnit === 'mm') {
      // Convert mm to feet and inches
      const mm = parseFloat(widthValue) || 0;
      const feet = Math.floor(mm / 304.8);
      const inches = Math.round(mm % 304.8 / 25.4);
      setWidthFeet(feet.toString());
      setWidthInches(inches.toString());
      setWidthUnit('ftIn');
    } else {
      // Convert feet and inches to mm
      const feet = parseFloat(widthFeet) || 0;
      const inches = parseFloat(widthInches) || 0;
      const totalInches = feet * 12 + inches;
      const mm = Math.round(totalInches * 25.4);
      setWidthValue(mm.toString());
      setWidthUnit('mm');
    }
  };
  // Calculate weight and amount (simplified)
  const calculateWeight = () => {
    // This is a simplified calculation - in a real app you'd use proper density formulas
    const thicknessVal = parseFloat(thickness) || 0;
    const widthVal = parseFloat(widthValue) || 0;
    // Calculate weight for each length entry
    const weights = lengthEntries.map(entry => {
      const lengthVal = parseFloat(entry.length) || 0;
      const piecesVal = entry.pieces || 0;
      // Convert ft&in to mm if needed
      const adjustedLength = entry.unit === 'ftIn' ? lengthVal * 304.8 : lengthVal;
      const adjustedWidth = widthUnit === 'ftIn' ? widthVal * 304.8 : widthVal;
      return thicknessVal * adjustedWidth * adjustedLength * piecesVal * 0.00000785;
    });
    // Sum all weights
    return weights.reduce((sum, weight) => sum + weight, 0).toFixed(2);
  };
  const totalWeight = parseFloat(calculateWeight());
  // Calculate total amount without GST
  const totalAmount = totalWeight * ratePerKg;
  // Calculate GST amount (18%)
  const gstAmount = totalAmount * 0.18;
  // Calculate total amount with GST
  const totalWithGst = totalAmount + gstAmount;
  // Ensure rate is never below 1
  const handleRateChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    setRatePerKg(numValue < 1 ? 1 : numValue);
  };
  // Create cart item and add to cart
  const handleAddToCart = (withGST: boolean) => {
    const item: CartItem = {
      id: uuidv4(),
      client,
      category,
      company,
      grade,
      color,
      coating,
      temper,
      guardFilm,
      thickness,
      width: {
        value: widthValue,
        unit: widthUnit
      },
      lengthEntries: [...lengthEntries],
      ratePerKg,
      isRateWithGST: withGST,
      totalWeight,
      totalAmount: withGST ? totalWithGst : totalAmount,
      date: new Date().toISOString(),
      status: 'pending'
    };
    onAddToCart(item);
  };
  return <div className="space-y-4 pb-8">
      <div className="flex items-center">
        <button onClick={onBack} className="p-2 mr-2 text-[#1A263B] hover:bg-[#E5E7EB] rounded-full">
          <ArrowLeftIcon size={20} />
        </button>
        <h2 className="text-2xl font-semibold text-[#1A263B] font-['Poppins']">
          {category} Details
        </h2>
      </div>

      <div className="p-5 bg-white rounded-lg shadow-md">
        <h3 className="mb-4 text-lg font-medium text-[#1A263B] border-b pb-2">
          Product Specifications
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1A263B]">
              Company
            </label>
            <select value={company} onChange={e => setCompany(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
              <option value="">Select Company</option>
              {companies.map(c => <option key={c} value={c}>
                  {c}
                </option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1A263B]">
                Grade
              </label>
              <select value={grade} onChange={e => setGrade(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
                <option value="">Select Grade</option>
                {grades.map(g => <option key={g} value={g}>
                    {g}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A263B]">
                Color
              </label>
              <select value={color} onChange={e => setColor(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
                <option value="">Select Color</option>
                {colors.map(c => <option key={c} value={c}>
                    {c}
                  </option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1A263B]">
                Coating
              </label>
              <select value={coating} onChange={e => setCoating(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
                <option value="">Select Coating</option>
                {coatings.map(c => <option key={c} value={c}>
                    {c}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A263B]">
                Temper
              </label>
              <select value={temper} onChange={e => setTemper(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
                <option value="">Select Temper</option>
                {tempers.map(t => <option key={t} value={t}>
                    {t}
                  </option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1A263B]">
              Guard Film
            </label>
            <select value={guardFilm} onChange={e => setGuardFilm(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]">
              <option value="">Select Guard Film</option>
              {guardFilms.map(g => <option key={g} value={g}>
                  {g}
                </option>)}
            </select>
          </div>
        </div>
        {isAvailable !== null && <div className={`flex items-center p-4 mt-4 rounded-lg ${isAvailable ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {isAvailable ? <>
                <CheckCircleIcon size={24} className="mr-3 text-green-600" />
                <span className="font-medium">
                  Product is available in stock
                </span>
              </> : <>
                <XCircleIcon size={24} className="mr-3 text-red-600" />
                <span className="font-medium">
                  Product is currently out of stock
                </span>
              </>}
          </div>}
      </div>

      {isAvailable && <>
          <div className="p-5 bg-white rounded-lg shadow-md">
            <h3 className="mb-4 text-lg font-medium text-[#1A263B] border-b pb-2">
              Dimensions
            </h3>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#1A263B]">
                  Thickness (mm)
                </label>
                <input type="number" step="0.01" value={thickness} onChange={e => setThickness(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]" placeholder="Enter thickness in mm" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-[#1A263B]">
                    Width
                  </label>
                  <button onClick={toggleWidthUnit} className="flex items-center text-sm text-[#1A263B] bg-[#F0F2F5] px-3 py-1 rounded-full">
                    {widthUnit === 'mm' ? <>
                        <span>mm</span>
                        <ToggleLeftIcon size={16} className="ml-1" />
                      </> : <>
                        <span>ft & in</span>
                        <ToggleRightIcon size={16} className="ml-1" />
                      </>}
                  </button>
                </div>
                {widthUnit === 'mm' ? <div className="relative">
                    <input type="number" value={widthValue} onChange={e => setWidthValue(e.target.value)} className="w-full p-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]" placeholder="Width in mm" />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <span className="text-[#7A8899]">mm</span>
                    </div>
                  </div> : <div className="flex space-x-2">
                    <div className="relative flex-1">
                      <input type="number" value={widthFeet} onChange={e => updateWidthFeetInches('feet', e.target.value)} className="w-full p-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]" placeholder="Feet" />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <span className="text-[#7A8899]">ft</span>
                      </div>
                    </div>
                    <div className="relative flex-1">
                      <input type="number" min="0" max="11" value={widthInches} onChange={e => updateWidthFeetInches('inches', e.target.value)} className="w-full p-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]" placeholder="Inches" />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <span className="text-[#7A8899]">in</span>
                      </div>
                    </div>
                  </div>}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-[#1A263B]">
                    Length & Pieces
                  </label>
                  <button onClick={addLengthEntry} className="flex items-center text-sm text-[#3BAF7A] font-medium">
                    <PlusCircleIcon size={16} className="mr-1" />
                    Add Length
                  </button>
                </div>
                {lengthEntries.map((entry, index) => <div key={entry.id} className="p-3 border border-[#E5E7EB] rounded-lg bg-[#F9FAFB]">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-[#1A263B]">
                        Length #{index + 1}
                      </span>
                      {lengthEntries.length > 1 && <button onClick={() => removeLengthEntry(entry.id)} className="text-red-500 hover:text-red-600">
                          <TrashIcon size={16} />
                        </button>}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs text-[#7A8899]">
                            Length
                          </label>
                          <button onClick={() => updateLengthEntry(entry.id, 'unit', entry.unit === 'mm' ? 'ftIn' : 'mm')} className="flex items-center text-xs text-[#1A263B] bg-[#E5E7EB] px-2 py-0.5 rounded-full">
                            {entry.unit === 'mm' ? <>
                                <span>mm</span>
                                <ToggleLeftIcon size={12} className="ml-1" />
                              </> : <>
                                <span>ft & in</span>
                                <ToggleRightIcon size={12} className="ml-1" />
                              </>}
                          </button>
                        </div>
                        {entry.unit === 'mm' ? <div className="relative">
                            <input type="number" value={entry.length} onChange={e => updateLengthEntry(entry.id, 'length', e.target.value || '1')} className="w-full p-2 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1A263B]" placeholder="mm" />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                              <span className="text-xs text-[#7A8899]">mm</span>
                            </div>
                          </div> : <div className="flex space-x-1">
                            <div className="relative flex-1">
                              <input type="number" value={lengthFeetInches[entry.id]?.feet || '0'} onChange={e => updateLengthFeetInches(entry.id, 'feet', e.target.value)} className="w-full p-2 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1A263B]" placeholder="Feet" />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-1 pointer-events-none">
                                <span className="text-xs text-[#7A8899]">
                                  ft
                                </span>
                              </div>
                            </div>
                            <div className="relative flex-1">
                              <input type="number" min="0" max="11" value={lengthFeetInches[entry.id]?.inches || '0'} onChange={e => updateLengthFeetInches(entry.id, 'inches', e.target.value)} className="w-full p-2 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1A263B]" placeholder="Inches" />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-1 pointer-events-none">
                                <span className="text-xs text-[#7A8899]">
                                  in
                                </span>
                              </div>
                            </div>
                          </div>}
                      </div>
                      <div>
                        <label className="block text-xs text-[#7A8899] mb-1">
                          Pieces
                        </label>
                        <input type="number" min="1" value={entry.pieces} onChange={e => updateLengthEntry(entry.id, 'pieces', parseInt(e.target.value) || 1)} className="w-full p-2 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1A263B]" />
                      </div>
                    </div>
                  </div>)}
              </div>
            </div>
          </div>
          <div className="p-5 bg-white rounded-lg shadow-md">
            <h3 className="mb-4 text-lg font-medium text-[#1A263B] border-b pb-2">
              Pricing
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#1A263B]">
                Rate per KG (₹)
              </label>
              <input type="number" step="0.01" min="1" value={ratePerKg} onChange={e => handleRateChange(e.target.value)} className="w-full p-3 mt-1 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-[#F9FAFB]" placeholder="Enter rate per kg" />
            </div>
            {dimensionsComplete && <div className="mt-5 space-y-4">
                <div className="p-4 bg-[#F0F2F5] rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#7A8899]">Total Weight:</span>
                      <span className="font-medium">{totalWeight} kg</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <button onClick={() => handleAddToCart(false)} disabled={!dimensionsComplete || ratePerKg < 1} className="p-4 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#F9FAFB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-[#1A263B]">
                        Without GST
                      </span>
                      <span className="text-sm text-[#7A8899]">
                        Add to Cart
                      </span>
                    </div>
                    <div className="text-xl font-bold text-[#1A263B]">
                      ₹ {totalAmount.toFixed(2)}
                    </div>
                  </button>
                  <button onClick={() => handleAddToCart(true)} disabled={!dimensionsComplete || ratePerKg < 1} className="p-4 border border-[#E5E7EB] rounded-lg bg-white hover:bg-[#F9FAFB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-[#1A263B]">
                        With GST (18%)
                      </span>
                      <span className="text-sm text-[#7A8899]">
                        Add to Cart
                      </span>
                    </div>
                    <div className="text-xl font-bold text-[#3BAF7A]">
                      ₹ {totalWithGst.toFixed(2)}
                    </div>
                    <div className="text-xs text-[#7A8899] mt-1">
                      Base: ₹{totalAmount.toFixed(2)} + GST: ₹
                      {gstAmount.toFixed(2)}
                    </div>
                  </button>
                </div>
              </div>}
          </div>
        </>}
    </div>;
}