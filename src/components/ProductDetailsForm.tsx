import React from 'react';

interface ProductDetailsFormProps {
  productDetails: {
    company: string;
    grade: string;
    color: string;
    coating: string;
    temper: string;
    guardFilm: string;
    thickness: string;
    width: string;
    length: string;
    pcs: string;
    rate: string;
    includeGST: boolean;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  totalWeight: number;
  totalAmount: number;
}

export function ProductDetailsForm({
  productDetails,
  onChange,
  totalWeight,
  totalAmount
}: ProductDetailsFormProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="company" className="block text-sm font-medium text-[#1A263B] mb-1">
          Company*
        </label>
        <select 
          id="company" 
          name="company" 
          value={productDetails.company} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select company</option>
          <option value="JSW">JSW</option>
          <option value="TATA">TATA</option>
          <option value="AMNS">AMNS</option>
          <option value="POSCO">POSCO</option>
          <option value="JSPL">JSPL</option>
          <option value="VSS Steels">VSS Steels</option>
        </select>
      </div>
      <div>
        <label htmlFor="grade" className="block text-sm font-medium text-[#1A263B] mb-1">
          Grade*
        </label>
        <select 
          id="grade" 
          name="grade" 
          value={productDetails.grade} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select grade</option>
          <option value="PRIME">PRIME</option>
          <option value="A">A</option>
          <option value="304">304</option>
          <option value="430">430</option>
          <option value="180">180</option>
          <option value="220">220</option>
        </select>
      </div>
      <div>
        <label htmlFor="color" className="block text-sm font-medium text-[#1A263B] mb-1">
          Color
        </label>
        <select 
          id="color" 
          name="color" 
          value={productDetails.color} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select color</option>
          <option value="Blue">Blue</option>
          <option value="Red">Red</option>
          <option value="Green">Green</option>
          <option value="White">White</option>
          <option value="Silver">Silver</option>
          <option value="Bare">Bare</option>
        </select>
      </div>
      <div>
        <label htmlFor="coating" className="block text-sm font-medium text-[#1A263B] mb-1">
          Coating (GSM)
        </label>
        <select 
          id="coating" 
          name="coating" 
          value={productDetails.coating} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select coating</option>
          <option value="30">30 GSM</option>
          <option value="60">60 GSM</option>
          <option value="90">90 GSM</option>
          <option value="120">120 GSM</option>
          <option value="150">150 GSM</option>
          <option value="180">180 GSM</option>
        </select>
      </div>
      <div>
        <label htmlFor="temper" className="block text-sm font-medium text-[#1A263B] mb-1">
          Temper
        </label>
        <select 
          id="temper" 
          name="temper" 
          value={productDetails.temper} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select temper</option>
          <option value="Soft">Soft</option>
          <option value="Hard">Hard</option>
          <option value="T1">T1</option>
          <option value="T2">T2</option>
          <option value="T3">T3</option>
        </select>
      </div>
      <div>
        <label htmlFor="guardFilm" className="block text-sm font-medium text-[#1A263B] mb-1">
          Guard Film
        </label>
        <select 
          id="guardFilm" 
          name="guardFilm" 
          value={productDetails.guardFilm} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
        >
          <option value="">Select guard film</option>
          <option value="NA">NA</option>
          <option value="Without">Without</option>
          <option value="Skyline">Skyline</option>
          <option value="Hindustan">Hindustan</option>
          <option value="Asia">Asia</option>
          <option value="Rangoli">Rangoli</option>
        </select>
      </div>
      <div>
        <label htmlFor="thickness" className="block text-sm font-medium text-[#1A263B] mb-1">
          Thickness (mm)*
        </label>
        <input 
          type="number" 
          id="thickness" 
          name="thickness" 
          value={productDetails.thickness} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
          placeholder="Enter thickness in mm" 
          step="0.1" 
        />
      </div>
      <div>
        <label htmlFor="width" className="block text-sm font-medium text-[#1A263B] mb-1">
          Width (mm)*
        </label>
        <input 
          type="number" 
          id="width" 
          name="width" 
          value={productDetails.width} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
          placeholder="Enter width in mm" 
        />
      </div>
      <div>
        <label htmlFor="length" className="block text-sm font-medium text-[#1A263B] mb-1">
          Length (mm)*
        </label>
        <input 
          type="number" 
          id="length" 
          name="length" 
          value={productDetails.length} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
          placeholder="Enter length in mm" 
        />
      </div>
      <div>
        <label htmlFor="pcs" className="block text-sm font-medium text-[#1A263B] mb-1">
          Pieces*
        </label>
        <input 
          type="number" 
          id="pcs" 
          name="pcs" 
          value={productDetails.pcs} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
          placeholder="Enter number of pieces" 
        />
      </div>
      <div>
        <label htmlFor="rate" className="block text-sm font-medium text-[#1A263B] mb-1">
          Rate (₹/kg)*
        </label>
        <input 
          type="number" 
          id="rate" 
          name="rate" 
          value={productDetails.rate} 
          onChange={onChange} 
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
          placeholder="Enter rate per kg" 
        />
      </div>
      <div className="flex items-center mt-1">
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <input 
              type="radio" 
              id="withoutGST" 
              name="includeGST" 
              checked={!productDetails.includeGST} 
              onChange={() => onChange({
                target: {
                  name: 'includeGST',
                  type: 'checkbox',
                  checked: false
                }
              } as any)} 
              className="h-4 w-4 text-[#1A263B] border-gray-300 focus:ring-[#1A263B]" 
            />
            <label htmlFor="withoutGST" className="ml-2 text-sm text-[#1A263B]">
              Without GST
            </label>
          </div>
          <div className="flex items-center">
            <input 
              type="radio" 
              id="withGST" 
              name="includeGST" 
              checked={productDetails.includeGST} 
              onChange={() => onChange({
                target: {
                  name: 'includeGST',
                  type: 'checkbox',
                  checked: true
                }
              } as any)} 
              className="h-4 w-4 text-[#1A263B] border-gray-300 focus:ring-[#1A263B]" 
            />
            <label htmlFor="withGST" className="ml-2 text-sm text-[#1A263B]">
              With GST
            </label>
          </div>
        </div>
      </div>
      <div className="md:col-span-2 grid grid-cols-2 gap-4 mt-2 bg-gray-50 p-3 rounded-lg">
        <div>
          <div className="text-sm text-[#7A8899]">Total Weight:</div>
          <div className="text-lg font-medium text-[#1A263B]">
            {totalWeight.toFixed(2)} kg
          </div>
        </div>
        <div>
          <div className="text-sm text-[#7A8899]">Total Amount:</div>
          <div className="text-lg font-medium text-[#1A263B]">
            ₹{totalAmount.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
