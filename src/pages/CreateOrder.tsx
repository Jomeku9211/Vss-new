import { useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { ProductCombinationCard } from '../components/ProductCombinationCard';
import { CartPreview } from '../components/CartPreview';
import { ClientSearch } from '../components/ClientSearch';
import { mpCities } from '../utils/mpCities';
import { db, isFirebaseReady } from '../lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { StockService, ProductSpecs } from '../lib/stockService';

type ClientDetails = {
  clientName: string;
  firmName: string;
  email: string;
  address: string;
  phone: string;
  city: string;
  deliveryDate: string;
};

type Client = {
  id: string;
  clientName: string;
  firmName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
};

export function CreateOrder() {
  const [clientDetails, setClientDetails] = useState<ClientDetails>({
    clientName: '',
    firmName: '',
    email: '',
    address: '',
    phone: '',
    city: '',
    deliveryDate: ''
  });
  const [cart, setCart] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [productDetails, setProductDetails] = useState<any>({});
  const [combinations, setCombinations] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleClientDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setClientDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setClientDetails({
      clientName: client.clientName,
      firmName: client.firmName,
      email: client.email,
      address: client.address,
      phone: client.phone,
      city: client.city,
      deliveryDate: ''
    });
  };

  const handleAddToCart = (product: any) => {
    setCart(prev => [...prev, product]);
  };

  const handleRemoveFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      setError('Please add at least one product to the cart.');
      return;
    }

    if (!clientDetails.clientName || !clientDetails.firmName || !clientDetails.phone || !clientDetails.city || !clientDetails.deliveryDate) {
      setError('Please fill in all required client details.');
      return;
    }

    if (!isFirebaseReady || !db) {
      setError('App is not connected to database.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Check stock availability for all products in cart
      const productSpecs: ProductSpecs[] = cart.map(item => {
        // Calculate width in mm
        let widthInMm = 0;
        if (item.widthUnit === 'ft') {
          const feet = parseFloat(item.widthFeet || '0');
          const inches = parseFloat(item.widthInches || '0');
          widthInMm = (feet * 12 + inches) * 25.4; // Convert feet+inches to mm
        } else {
          widthInMm = parseFloat(item.width || '0');
        }

        // Calculate length in mm (use first length entry)
        let lengthInMm = 0;
        if (item.lengthEntries && item.lengthEntries.length > 0) {
          const firstEntry = item.lengthEntries[0];
          if (firstEntry.unit === 'ft') {
            const feet = parseFloat(firstEntry.feet || '0');
            const inches = parseFloat(firstEntry.inches || '0');
            lengthInMm = (feet * 12 + inches) * 25.4; // Convert feet+inches to mm
          } else {
            lengthInMm = parseFloat(firstEntry.length || '0');
          }
        }

        return {
          product: item.category,
          company: item.company,
          grade: item.grade,
          color: item.color,
          coating: item.coating,
          temper: item.temper,
          guardFilm: item.guardFilm,
          thickness: parseFloat(item.thickness || '0'),
          width: widthInMm,
          length: lengthInMm,
          weight: item.totalWeight
        };
      });

      const stockCheck = await StockService.checkMultipleProducts(productSpecs);
      
      if (!stockCheck.allAvailable) {
        const unavailableProducts = stockCheck.results
          .filter(result => !result.isAvailable)
          .map(result => result.product)
          .join(', ');
        setError(`Order cannot be placed due to insufficient stock for: ${unavailableProducts}`);
        return;
      }

      // Create order with stock information and pricing
      const orderData = {
        clientDetails,
        products: cart.map((item, index) => ({
          // Product Category Details
          category: item.category,
          company: item.company,
          grade: item.grade,
          color: item.color,
          coating: item.coating,
          temper: item.temper,
          guardFilm: item.guardFilm,
          
          // Product Combination Details
          thickness: item.thickness,
          thicknessUnit: item.thicknessUnit,
          width: item.width,
          widthUnit: item.widthUnit,
          widthFeet: item.widthFeet,
          widthInches: item.widthInches,
          lengthEntries: item.lengthEntries,
          
          // Pricing and Weight
          rate: item.rate,
          includeGST: item.includeGST,
          totalWeight: item.totalWeight,
          totalAmount: item.totalAmount,
          pricePerKg: item.pricePerKg || stockCheck.results[index].stockItem?.pricePerKg || 0,
          
          // Stock Information
          stockInfo: stockCheck.results[index],
          originalProduct: item.category,
          actualProduct: stockCheck.results[index].stockItem?.product || item.category,
          isStockAvailable: stockCheck.results[index].isAvailable,
          stockMessage: stockCheck.results[index].message
        })),
        status: 'new',
        createdAt: serverTimestamp(),
        totalWeight: cart.reduce((sum, item) => sum + item.totalWeight, 0),
        totalAmount: cart.reduce((sum, item) => sum + item.totalAmount, 0),
        totalAmountWithGST: cart.reduce((sum, item) => sum + (item.totalAmountWithGST || item.totalAmount || 0), 0),
        orderId: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`, // Generate order ID
      };

      console.log('Creating order with data:', orderData);
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      console.log('Order created with ID:', docRef.id);
      
      setSuccess(`Order created successfully! Order ID: ${orderData.orderId}`);
      setClientDetails({
        clientName: '',
        firmName: '',
        email: '',
        address: '',
        phone: '',
        city: '',
        deliveryDate: ''
      });
      setCart([]);
      setSelectedClient(null);
      setSelectedCategory('');
      setProductDetails({
        company: '',
        grade: '',
        color: '',
        coating: '',
        temper: '',
        guardFilm: ''
      });
    } catch (e: any) {
      console.error('Order creation error:', e);
      setError(`Failed to create order: ${e?.message || 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const calculateTotalWeight = () => {
    return cart.reduce((sum, item) => sum + item.totalWeight, 0);
  };

  const calculateTotalAmount = () => {
    return cart.reduce((sum, item) => sum + item.totalAmount, 0);
  };

  const calculateGST = () => {
    return calculateTotalAmount() * 0.18;
  };

  const calculateGrandTotal = () => {
    return calculateTotalAmount() + calculateGST();
  };

  return (
    <div className="flex h-screen w-full bg-neutral-light font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
        <h1 className="font-poppins text-3xl font-bold text-primary mb-1">Create Order</h1>
        <p className="text-neutral-gray mb-6">Fill in the details to create a new order</p>

        {error && <div className="text-red-700 bg-red-50 border border-red-200 rounded-md p-3 text-sm mb-4">{error}</div>}
        {success && <div className="text-green-700 bg-green-50 border border-green-200 rounded-md p-3 text-sm mb-4">{success}</div>}

        <div className="space-y-6">
          {/* Top Row - Client Info and Product Category */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Client Information */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-[#1A263B]">Client Information</h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <ClientSearch 
                  onClientSelect={handleClientSelect}
                  selectedClient={selectedClient}
                />
              </div>
              <div>
                <label htmlFor="clientName" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Client Name*
                </label>
                <input 
                  type="text" 
                  id="clientName" 
                  name="clientName" 
                  value={clientDetails.clientName} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                  placeholder="Enter client name" 
                  required
                />
              </div>
              <div>
                <label htmlFor="firmName" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Firm Name*
                </label>
                <input 
                  type="text" 
                  id="firmName" 
                  name="firmName" 
                  value={clientDetails.firmName} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                  placeholder="Enter firm name" 
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Email
                </label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  value={clientDetails.email} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                  placeholder="Enter email address" 
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Phone*
                </label>
                <input 
                  type="tel" 
                  id="phone" 
                  name="phone" 
                  value={clientDetails.phone} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                  placeholder="Enter phone number" 
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="address" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Address
                </label>
                <input 
                  type="text" 
                  id="address" 
                  name="address" 
                  value={clientDetails.address} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                  placeholder="Enter full address" 
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-[#1A263B] mb-1">
                  City*
                </label>
                <select 
                  id="city" 
                  name="city" 
                  value={clientDetails.city} 
                  onChange={handleClientDetailsChange} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                  required
                >
                  <option value="">Select city</option>
                  {mpCities.map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="deliveryDate" className="block text-sm font-medium text-[#1A263B] mb-1">
                  Delivery Date*
                </label>
                <div className="relative">
                  <input 
                    type="date" 
                    id="deliveryDate" 
                    name="deliveryDate" 
                    value={clientDetails.deliveryDate} 
                    onChange={handleClientDetailsChange} 
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20" 
                    required
                  />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Product Category */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-[#1A263B]">Product Category</h2>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                {/* Product Category Selection */}
                <div>
                  <h3 className="text-md font-medium text-gray-700 mb-3">Select Product Category</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { id: 'hr_sheet', name: 'HR SHEET' },
                      { id: 'hr_coil', name: 'HR COIL' },
                      { id: 'cr_sheet', name: 'CR SHEET' },
                      { id: 'cr_coil', name: 'CR COIL' },
                      { id: 'gp_coil', name: 'GP COIL' },
                      { id: 'color_coil', name: 'COLOR COIL' },
                      { id: 'gc_sheet', name: 'GC SHEET' },
                      { id: 'gc_coil', name: 'GC COIL' },
                      { id: 'profile_sheet', name: 'PROFILE SHEET' },
                      { id: 'gp_sheet', name: 'GP SHEET' },
                      { id: 'cp_sheet', name: 'CP SHEET' },
                      { id: 'cp_coil', name: 'CP COIL' }
                    ].map(category => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.name)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
                          selectedCategory === category.name
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <div className="font-medium">{category.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Details Form */}
                {selectedCategory && (
                  <div>
                    <h3 className="text-md font-medium text-gray-700 mb-3">Product Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Company
                        </label>
                        <select
                          value={productDetails.company || ''}
                          onChange={(e) => setProductDetails({...productDetails, company: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Company</option>
                          {['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'].map(company => (
                            <option key={company} value={company}>{company}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Grade
                        </label>
                        <select
                          value={productDetails.grade || ''}
                          onChange={(e) => setProductDetails({...productDetails, grade: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Grade</option>
                          {['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'].map(grade => (
                            <option key={grade} value={grade}>{grade}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Color
                        </label>
                        <select
                          value={productDetails.color || ''}
                          onChange={(e) => setProductDetails({...productDetails, color: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Color</option>
                          {['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'].map(color => (
                            <option key={color} value={color}>{color}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Coating
                        </label>
                        <select
                          value={productDetails.coating || ''}
                          onChange={(e) => setProductDetails({...productDetails, coating: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Coating</option>
                          {['70', '80', '90', '100', '120', '150', '180'].map(coating => (
                            <option key={coating} value={coating}>{coating}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Temper
                        </label>
                        <select
                          value={productDetails.temper || ''}
                          onChange={(e) => setProductDetails({...productDetails, temper: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Temper</option>
                          {['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'].map(temper => (
                            <option key={temper} value={temper}>{temper}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1A263B] mb-1">
                          Guard Film
                        </label>
                        <select
                          value={productDetails.guardFilm || ''}
                          onChange={(e) => setProductDetails({...productDetails, guardFilm: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]/20 bg-white"
                        >
                          <option value="">Select Guard Film</option>
                          {['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'].map(guardFilm => (
                            <option key={guardFilm} value={guardFilm}>{guardFilm}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>

          {/* Product Combination - Full Width */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-[#1A263B]">Product Combination</h2>
            </div>
            <div className="p-4">
              {selectedCategory ? (
                <ProductCombinationCard
                  combination={combinations[0] || {
                    id: 'single',
                    thickness: '',
                    thicknessUnit: 'mm',
                    width: '',
                    widthUnit: 'mm',
                    widthFeet: '',
                    widthInches: '0',
                    lengthEntries: [{
                      id: 'single_l1',
                      length: '',
                      pieces: '',
                      unit: 'mm',
                      feet: '',
                      inches: '0'
                    }],
                    totalWeight: 0,
                    totalAmount: 0,
                    pricePerKg: 0,
                    rate: '',
                    includeGST: false,
                    isStockAvailable: false,
                    stockMessage: ''
                  }}
                  onUpdate={(updated) => {
                    setCombinations([updated]);
                  }}
                  onAddToCart={(combo) => {
                    const product = {
                      id: Date.now().toString() + Math.random(),
                      category: selectedCategory,
                      ...productDetails,
                      ...combo
                    };
                    handleAddToCart(product);
                  }}
                  productCategory={selectedCategory}
                  productDetails={productDetails}
                />
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Please select a product category first.</p>
                </div>
              )}
            </div>
          </div>

          {/* Full Width Order Summary */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-[#1A263B]">Order Summary</h2>
            </div>
            <div className="p-4 space-y-4">
              {/* Cart Preview */}
              {cart.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-md font-medium text-gray-700 mb-3">Added Products</h3>
                  <CartPreview cart={cart} onRemoveItem={handleRemoveFromCart} />
                </div>
              )}
              
              {/* Order Summary */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Weight:</span>
                  <span className="font-semibold">{calculateTotalWeight().toFixed(2)} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST (18%):</span>
                  <span className="font-semibold">₹{calculateGST().toFixed(2)}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Total Amount:</span>
                  <span className="font-bold text-blue-600">₹{calculateGrandTotal().toFixed(2)}</span>
                </div>
              </div>
              
              {cart.length > 0 && (
                <div className="mt-6 space-y-2">
                  <button 
                    onClick={handleSubmitOrder}
                    disabled={submitting || !isFirebaseReady} 
                    className="w-full bg-accent-green hover:bg-accent-green/90 text-white px-4 py-2.5 rounded-lg font-medium transition-all duration-300 disabled:opacity-60"
                  >
                    {submitting ? 'Creating Order…' : 'Create Order'}
                  </button>
                  <button className="w-full bg-white text-[#1A263B] border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-lg font-medium transition-colors">
                    Save as Draft
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}