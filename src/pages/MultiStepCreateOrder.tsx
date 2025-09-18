import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ClientSelectionStep } from '../components/order-steps/ClientSelectionStep';
import { ProductSelectionStep } from '../components/order-steps/ProductSelectionStep';
import { ProductConfigurationStep } from '../components/order-steps/ProductConfigurationStep';
import { OrderReviewStep } from '../components/order-steps/OrderReviewStep';
import { db, isFirebaseReady, auth } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import { StockService, ProductSpecs } from '../lib/stockService';
import { UnitConverter } from '../lib/unitConverter';
import { onAuthStateChanged, type User } from 'firebase/auth';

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

type ProductCombination = {
  id: string;
  thickness: string;
  thicknessUnit: 'mm' | 'ft';
  width: string;
  widthUnit: 'mm' | 'ft';
  widthFeet?: string;
  widthInches?: string;
  length: string;
  lengthUnit: 'mm' | 'ft';
  lengthFeet?: string;
  lengthInches?: string;
  pieces: string;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  pricePerKg: number;
  rate: string;
  includeGST: boolean;
  isStockAvailable?: boolean;
  stockMessage?: string;
};

const STEPS = {
  CLIENT: 'client',
  PRODUCT_CATEGORY: 'product_category',
  PRODUCT_CONFIG: 'product_config',
  REVIEW: 'review'
};

export function MultiStepCreateOrder() {
  const [currentStep, setCurrentStep] = useState(STEPS.CLIENT);
  const [user, setUser] = useState<User | null>(null);
  const [clientDetails, setClientDetails] = useState<ClientDetails>({
    clientName: '',
    firmName: '',
    email: '',
    address: '',
    phone: '',
    city: '',
    deliveryDate: ''
  });
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [productDetails, setProductDetails] = useState<any>({});
  const [combinations, setCombinations] = useState<ProductCombination[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string>('');

  // Remove undefined values so Firestore addDoc doesn't fail
  const sanitizeForFirestore = (value: any): any => {
    if (Array.isArray(value)) {
      return value.map(sanitizeForFirestore);
    }
    if (value && typeof value === 'object') {
      const out: any = {};
      Object.keys(value).forEach((k) => {
        const v = (value as any)[k];
        if (v === undefined) return; // drop undefined
        out[k] = sanitizeForFirestore(v);
      });
      return out;
    }
    return value;
  };

  // Authentication
  useEffect(() => {
    if (!auth) return;
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  // Load clients
  useEffect(() => {
    if (!isFirebaseReady || !db) return;
    
    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const clientsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Client[];
      setClients(clientsData);
    });

    return () => unsubscribe();
  }, []);

  // Initialize product details when category is selected
  useEffect(() => {
    if (selectedCategory) {
      setProductDetails({
        company: '',
        grade: '',
        color: '',
        coating: '',
        temper: '',
        guardFilm: ''
      });
      
      // Create initial combination
      const initialCombination: ProductCombination = {
        id: `combo_${Date.now()}`,
        thickness: '',
        thicknessUnit: 'mm',
        width: '',
        widthUnit: 'mm',
        length: '',
        lengthUnit: 'mm',
        pieces: '1',
        totalWeight: 0,
        totalAmount: 0,
        totalAmountWithGST: 0,
        pricePerKg: 0,
        rate: '',
        includeGST: false,
        isStockAvailable: false,
        stockMessage: ''
      };
      
      setCombinations([initialCombination]);
    }
  }, [selectedCategory]);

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

  const createNewClient = async (clientData: ClientDetails): Promise<Client> => {
    if (!isFirebaseReady || !db) {
      throw new Error('Database not available');
    }

    try {
      const docRef = await addDoc(collection(db, 'clients'), {
        clientName: clientData.clientName,
        firmName: clientData.firmName,
        email: clientData.email,
        address: clientData.address,
        phone: clientData.phone,
        city: clientData.city,
        createdAt: serverTimestamp()
      });

      return {
        id: docRef.id,
        clientName: clientData.clientName,
        firmName: clientData.firmName,
        email: clientData.email,
        address: clientData.address,
        phone: clientData.phone,
        city: clientData.city
      };
    } catch (error) {
      console.error('Error creating client:', error);
      throw error;
    }
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
  };

  const handleUpdateCombination = (updatedCombination: ProductCombination) => {
    setCombinations(prev => 
      prev.map(combo => 
        combo.id === updatedCombination.id ? updatedCombination : combo
      )
    );
  };

  const handleAddToCart = (product: any) => {
    setCart(prev => [...prev, product]);
  };

  const handleEditItem = (item: any, index: number) => {
    // Remove the item from cart
    setCart(prev => prev.filter((_, i) => i !== index));
    
    // Pre-fill the combination form with the item data
    const updatedCombination = {
      ...item,
      id: `combo_${Date.now()}`, // Generate new ID
    };
    
    // Update the combinations array with the pre-filled data
    setCombinations([updatedCombination]);
  };

  const handleDeleteItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      setError('Please add at least one product to the cart.');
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
      // Do not re-check stock here; it was already validated during configuration

      // Create new client if not selected from existing clients
      let finalClientDetails = clientDetails;
      if (!selectedClient) {
        try {
          const newClient = await createNewClient(clientDetails);
          setSelectedClient(newClient);
          finalClientDetails = {
            ...clientDetails
          };
          console.log('New client created:', newClient);
        } catch (error) {
          console.error('Failed to create client:', error);
          setError('Failed to create client. Please try again.');
          return;
        }
      }

      // Create order with dimensions in mm
      const orderData = {
        clientDetails: finalClientDetails,
        products: cart.map((item, index) => ({
          category: selectedCategory,
          company: item.company,
          grade: item.grade,
          color: item.color,
          coating: item.coating,
          temper: item.temper,
          guardFilm: item.guardFilm,
          // Store dimensions in mm
          thickness: UnitConverter.parseDimensionInput(item.thickness, item.thicknessUnit),
          width: UnitConverter.parseDimensionInput(item.width, item.widthUnit, item.widthFeet, item.widthInches),
          length: UnitConverter.parseDimensionInput(item.length, item.lengthUnit, item.lengthFeet, item.lengthInches),
          pieces: item.pieces,
          // Keep original input for display
          thicknessInput: item.thickness,
          thicknessUnit: item.thicknessUnit,
          widthInput: item.width,
          widthUnit: item.widthUnit,
          // Optional fields only if present
          ...(item.widthFeet ? { widthFeet: item.widthFeet } : {}),
          ...(item.widthInches ? { widthInches: item.widthInches } : {}),
          lengthInput: item.length,
          lengthUnit: item.lengthUnit,
          ...(item.lengthFeet ? { lengthFeet: item.lengthFeet } : {}),
          ...(item.lengthInches ? { lengthInches: item.lengthInches } : {}),
          rate: item.rate,
          includeGST: item.includeGST,
          totalWeight: item.totalWeight,
          totalAmount: item.totalAmount,
          pricePerKg: item.pricePerKg || 0,
          ...(item.stockInfo ? { stockInfo: item.stockInfo } : {}),
          originalProduct: selectedCategory,
          ...(item.actualProduct ? { actualProduct: item.actualProduct } : {}),
          isStockAvailable: !!item.isStockAvailable,
          ...(item.stockMessage ? { stockMessage: item.stockMessage } : {})
        })),
        status: 'new',
        createdAt: serverTimestamp(),
        totalWeight: cart.reduce((sum, item) => sum + item.totalWeight, 0),
        totalAmount: cart.reduce((sum, item) => sum + item.totalAmount, 0),
        totalAmountWithGST: cart.reduce((sum, item) => sum + (item.totalAmountWithGST || 0), 0),
        orderId: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      };

      // Reserve weight for each product in the order
      const reservationResults = await Promise.all(
        cart.map(async (item, index) => {
          const stockId = item.stockId;
          if (stockId) {
            return await StockService.reserveWeightForOrder(stockId, item.totalWeight);
          }
          return false;
        })
      );

      // Check if all reservations were successful
      const allReservationsSuccessful = reservationResults.every(result => result);
      
      if (!allReservationsSuccessful) {
        setError('Failed to reserve stock for some products. Please try again.');
        return;
      }

      // Generate order ID
      const generatedOrderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setOrderId(generatedOrderId);

      // Create order with approval workflow
      const orderDataWithApproval = {
        ...orderData,
        orderId: generatedOrderId,
        status: 'pending_approval', // Order goes for approval
        stockReservations: cart.map((item, index) => ({
          stockId: item.stockId || null,
          reservedWeight: item.totalWeight,
          productKey: `${selectedCategory}|${item.company}|${item.grade}|${item.color}|${item.coating}|${item.temper}|${item.guardFilm}`
        })),
        approvalWorkflow: {
          currentStatus: 'pending_approval',
          submittedAt: serverTimestamp(),
          submittedBy: user?.uid || 'unknown',
          submittedByName: user?.displayName || user?.email || 'Unknown User',
          approvalHistory: [{
            status: 'pending_approval',
            timestamp: serverTimestamp(),
            actionBy: user?.uid || 'unknown',
            actionByName: user?.displayName || user?.email || 'Unknown User',
            notes: 'Order submitted for approval'
          }]
        },
        productionAssignment: {
          assignedTo: null,
          assignedAt: null,
          assignedBy: null,
          productionIncharge: null,
          dispatchManager: null
        }
      };

      await addDoc(collection(db, 'orders'), sanitizeForFirestore(orderDataWithApproval));
      
      setSuccess('Order created successfully! Stock has been reserved.');
      
      // Reset form
      setTimeout(() => {
        setCurrentStep(STEPS.CLIENT);
        setClientDetails({
          clientName: '',
          firmName: '',
          email: '',
          address: '',
          phone: '',
          city: '',
          deliveryDate: ''
        });
        setSelectedClient(null);
        setSelectedCategory('');
        setProductDetails({});
        setCombinations([]);
        setCart([]);
        setSuccess(null);
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    switch (currentStep) {
      case STEPS.CLIENT:
        setCurrentStep(STEPS.PRODUCT_CATEGORY);
        break;
      case STEPS.PRODUCT_CATEGORY:
        setCurrentStep(STEPS.PRODUCT_CONFIG);
        break;
      case STEPS.PRODUCT_CONFIG:
        setCurrentStep(STEPS.REVIEW);
        break;
    }
  };

  const previousStep = () => {
    switch (currentStep) {
      case STEPS.PRODUCT_CATEGORY:
        setCurrentStep(STEPS.CLIENT);
        break;
      case STEPS.PRODUCT_CONFIG:
        setCurrentStep(STEPS.PRODUCT_CATEGORY);
        break;
      case STEPS.REVIEW:
        setCurrentStep(STEPS.PRODUCT_CONFIG);
        break;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case STEPS.CLIENT:
        return (
          <ClientSelectionStep
            clientDetails={clientDetails}
            onClientDetailsChange={handleClientDetailsChange}
            onClientSelect={handleClientSelect}
            selectedClient={selectedClient}
            clients={clients}
            onNext={nextStep}
          />
        );
      case STEPS.PRODUCT_CATEGORY:
        return (
          <ProductSelectionStep
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
            productDetails={productDetails}
            onProductDetailsChange={(field, value) => setProductDetails(prev => ({ ...prev, [field]: value }))}
            onNext={nextStep}
            onPrevious={previousStep}
          />
        );
      case STEPS.PRODUCT_CONFIG:
        return (
          <ProductConfigurationStep
            selectedCategory={selectedCategory}
            productDetails={productDetails}
            combinations={combinations}
            onUpdate={handleUpdateCombination}
            onAddToCart={handleAddToCart}
            onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
            onPrevious={previousStep}
            onNext={nextStep}
            cart={cart}
            clientDetails={clientDetails}
            selectedClient={selectedClient}
          />
        );
      case STEPS.REVIEW:
        return (
          <OrderReviewStep
            clientDetails={clientDetails}
            cart={cart}
            selectedCategory={selectedCategory}
            orderId={orderId}
            onPrevious={previousStep}
            onSubmit={handleSubmitOrder}
            submitting={submitting}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
        {error && (
          <div className="mb-4 bg-red-50 text-red-700 border border-red-200 rounded-md p-3">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-50 text-green-700 border border-green-200 rounded-md p-3">
            {success}
          </div>
        )}
        
        {renderStep()}
      </main>
    </div>
  );
}
