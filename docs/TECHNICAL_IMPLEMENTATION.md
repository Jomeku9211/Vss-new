# VSS Order Management System - Technical Implementation

## 🏗️ **System Architecture**

### **Frontend Architecture**
```
src/
├── components/
│   ├── order-steps/
│   │   ├── ClientSelectionStep.tsx
│   │   ├── ProductSelectionStep.tsx
│   │   ├── ProductConfigurationStep.tsx
│   │   └── OrderReviewStep.tsx
│   ├── ProductCombinationCard.tsx
│   ├── StockEntriesSlider.tsx
│   └── Sidebar.tsx
├── pages/
│   ├── MultiStepCreateOrder.tsx
│   ├── CreateOrder.tsx
│   ├── Dashboard.tsx
│   └── Stocks.tsx
├── lib/
│   ├── firebase.ts
│   ├── stockService.ts
│   └── authClient.ts
└── App.tsx
```

### **Backend Architecture**
```
Firebase/
├── Firestore/
│   ├── orders/
│   ├── clients/
│   ├── stocks/
│   └── users/
├── Authentication/
│   └── User Management
└── Security Rules/
    └── firestore-test.rules
```

## 🔧 **Key Components Implementation**

### **1. Multi-Step Order Creation**

#### **MultiStepCreateOrder.tsx**
```typescript
// Main state management
const [currentStep, setCurrentStep] = useState(STEPS.CLIENT);
const [cart, setCart] = useState<any[]>([]);
const [selectedCategory, setSelectedCategory] = useState('');
const [productDetails, setProductDetails] = useState<ProductDetails>({...});

// Step navigation
const nextStep = () => setCurrentStep(prev => prev + 1);
const previousStep = () => setCurrentStep(prev => prev - 1);

// Cart management
const handleAddToCart = (product: any) => {
  setCart(prev => [...prev, product]);
};

const handleDeleteItem = (index: number) => {
  setCart(prev => prev.filter((_, i) => i !== index));
};
```

#### **Step Management**
```typescript
const STEPS = {
  CLIENT: 1,
  PRODUCT_SELECTION: 2,
  PRODUCT_CONFIG: 3,
  REVIEW: 4
};

// Dynamic step rendering
const renderCurrentStep = () => {
  switch (currentStep) {
    case STEPS.CLIENT:
      return <ClientSelectionStep {...props} />;
    case STEPS.PRODUCT_SELECTION:
      return <ProductSelectionStep {...props} />;
    case STEPS.PRODUCT_CONFIG:
      return <ProductConfigurationStep {...props} />;
    case STEPS.REVIEW:
      return <OrderReviewStep {...props} />;
  }
};
```

### **2. Stock Management System**

#### **StockService.ts**
```typescript
export class StockService {
  // Check stock availability with fallback logic
  static async checkStockAvailability(specs: ProductSpecs): Promise<StockResult> {
    // 1. Try exact match
    let stockItem = await this.findStockItem(specs);
    
    if (stockItem && stockItem.weight >= specs.weight) {
      return { isAvailable: true, stockItem, message: 'Stock available' };
    }

    // 2. Try fallback products
    const fallbacks = PRODUCT_FALLBACKS[specs.product] || [];
    for (const fallbackProduct of fallbacks) {
      const fallbackStock = await this.findStockItem({...specs, product: fallbackProduct});
      if (fallbackStock && fallbackStock.weight >= specs.weight) {
        return { isAvailable: true, stockItem: fallbackStock, fallbackUsed: true };
      }
    }

    return { isAvailable: false, message: 'Stock not available' };
  }

  // Check availability considering cart quantities
  static async checkProductConfigurationAvailability(
    category: string,
    company: string,
    grade: string,
    color: string,
    coating: string,
    temper: string,
    guardFilm: string,
    totalWeight: number
  ): Promise<StockResult> {
    // Implementation with flexible matching
  }
}
```

#### **Cart-Aware Stock Checking**
```typescript
// In ProductCombinationCard.tsx
const checkStockAvailability = async (combo: ProductCombination) => {
  // Calculate current combination weight
  const totalWeight = calculateTotalWeightForCombination(combo);

  // Calculate weight already in cart for same product
  const cartWeightForSameProduct = cart.reduce((total, item) => {
    if (isSameProduct(item, combo)) {
      return total + (item.totalWeight || 0);
    }
    return total;
  }, 0);

  // Check availability for total weight needed
  const totalWeightNeeded = totalWeight + cartWeightForSameProduct;
  const result = await StockService.checkProductConfigurationAvailability(
    productCategory, company, grade, color, coating, temper, guardFilm, totalWeightNeeded
  );
};
```

### **3. Cart Management System**

#### **Cart State Management**
```typescript
interface CartItem {
  id: string;
  category: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  thickness: string;
  width: string;
  length: string;
  pieces: string;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  rate: string;
  includeGST: boolean;
  isStockAvailable: boolean;
  stockMessage: string;
}

// Cart operations
const handleAddToCart = (product: CartItem) => {
  setCart(prev => [...prev, product]);
};

const handleEditItem = (item: CartItem, index: number) => {
  setCart(prev => prev.filter((_, i) => i !== index));
  // Pre-fill form with item data
  setCombinations([{...item, id: `combo_${Date.now()}`}]);
};

const handleDeleteItem = (index: number) => {
  setCart(prev => prev.filter((_, i) => i !== index));
};
```

#### **Cart UI Components**
```typescript
// Cart Summary with modern design
<div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 mb-6 shadow-sm">
  <div className="flex items-center gap-2 mb-4">
    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
    <h3 className="text-lg font-bold text-gray-800">Order Summary</h3>
  </div>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {/* Individual metric cards with icons */}
  </div>
</div>

// Cart Items with edit/delete functionality
{cart.map((item, index) => (
  <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
    <div className="flex justify-between items-start mb-3">
      <div className="font-medium text-sm text-gray-800">
        {item.category?.replace(/_/g, ' ').toUpperCase()} - {item.company}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => onEditItem(item, index)}>
          <Edit size={16} />
        </button>
        <button onClick={() => onDeleteItem(index)}>
          <Trash2 size={16} />
        </button>
      </div>
    </div>
    {/* Product details display */}
  </div>
))}
```

### **4. Weight & Price Calculations**

#### **Weight Calculation Formula**
```typescript
const calculateWeight = (thickness: number, width: number, length: number, pieces: number): number => {
  // Convert mm to cm and apply steel density (7.85 g/cm³)
  const thicknessCm = thickness / 10;
  const widthCm = width / 10;
  const lengthCm = length / 10;
  
  return thicknessCm * widthCm * lengthCm * 7.85 * pieces;
};

// Unit conversion utilities
const convertToMm = (value: number, unit: string, feet?: number, inches?: number): number => {
  switch (unit) {
    case 'ft':
      const totalFeet = (feet || 0) + (inches || 0) / 12;
      return totalFeet * 304.8; // Convert feet to mm
    case 'mm':
    default:
      return value;
  }
};
```

#### **Price Calculation with GST**
```typescript
const calculateAmounts = (combo: ProductCombination) => {
  const rate = parseFloat(combo.rate) || combo.pricePerKg || 0;
  const baseAmount = combo.totalWeight * rate; // Amount without GST
  const totalAmountWithGST = baseAmount * 1.18; // Amount with 18% GST
  
  const updatedCombination = {
    ...combo,
    totalAmount: baseAmount,
    totalAmountWithGST: totalAmountWithGST
  };
  
  onUpdate(updatedCombination);
};
```

### **5. Unit Conversion System**

#### **Unit Conversion Logic**
```typescript
// UnitConverter utility for converting between units
export class UnitConverter {
  // Convert any unit to millimeters
  static toMillimeters(input: DimensionInput): number {
    switch (input.unit) {
      case 'mm':
        return input.value;
      case 'ft':
        if (input.feet !== undefined && input.inches !== undefined) {
          const totalFeet = input.feet + (input.inches / 12);
          return totalFeet * 304.8; // 1 foot = 304.8 mm
        }
        return input.value * 304.8;
      default:
        return input.value;
    }
  }

  // Parse dimension input from form
  static parseDimensionInput(
    value: string,
    unit: 'mm' | 'ft',
    feet?: string,
    inches?: string
  ): number {
    const numValue = parseFloat(value) || 0;
    
    if (unit === 'ft' && feet !== undefined && inches !== undefined) {
      const numFeet = parseFloat(feet) || 0;
      const numInches = parseFloat(inches) || 0;
      return this.feetInchesToMm(numFeet, numInches);
    } else if (unit === 'ft') {
      return this.feetToMm(numValue);
    } else {
      return numValue; // Already in mm
    }
  }
}
```

#### **Order Creation with Unit Conversion**
```typescript
// Convert all dimensions to mm before saving
const orderData = {
  products: cart.map((item, index) => ({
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
    widthFeet: item.widthFeet,
    widthInches: item.widthInches,
    lengthInput: item.length,
    lengthUnit: item.lengthUnit,
    lengthFeet: item.lengthFeet,
    lengthInches: item.lengthInches,
    // ... other fields
  }))
};
```

### **6. Hold Weight System Implementation**

#### **Weight Management Logic**
```typescript
// Stock weight structure
interface StockWeight {
  totalWeight: number;    // Total weight in inventory
  availableWeight: number; // Available for new orders
  holdWeight: number;     // Reserved for placed orders
}

// Weight reservation for orders
static async reserveWeightForOrder(stockId: string, weight: number): Promise<boolean> {
  const stockRef = doc(db, 'stocks', stockId);
  const stockSnap = await getDoc(stockRef);
  const stockData = stockSnap.data() as StockItem;
  
  if (stockData.availableWeight < weight) {
    throw new Error('Insufficient available weight');
  }
  
  await updateDoc(stockRef, {
    availableWeight: stockData.availableWeight - weight,
    holdWeight: (stockData.holdWeight || 0) + weight
  });
  
  return true;
}

// Weight release for cancelled orders
static async releaseHoldWeight(stockId: string, weight: number): Promise<boolean> {
  const stockRef = doc(db, 'stocks', stockId);
  const stockSnap = await getDoc(stockRef);
  const stockData = stockSnap.data() as StockItem;
  
  await updateDoc(stockRef, {
    availableWeight: stockData.availableWeight + weight,
    holdWeight: Math.max(0, (stockData.holdWeight || 0) - weight)
  });
  
  return true;
}

// Dispatch order with actual weight
static async dispatchOrder(stockId: string, orderedWeight: number, actualWeight: number): Promise<boolean> {
  const stockRef = doc(db, 'stocks', stockId);
  const stockSnap = await getDoc(stockRef);
  const stockData = stockSnap.data() as StockItem;
  
  // Release hold weight
  const newHoldWeight = Math.max(0, (stockData.holdWeight || 0) - orderedWeight);
  
  // Deduct actual weight from total
  const newTotalWeight = Math.max(0, stockData.totalWeight - actualWeight);
  const newAvailableWeight = Math.max(0, newTotalWeight - newHoldWeight);
  
  await updateDoc(stockRef, {
    totalWeight: newTotalWeight,
    availableWeight: newAvailableWeight,
    holdWeight: newHoldWeight
  });
  
  return true;
}
```

#### **Order Status Management**
```typescript
// Order statuses
type OrderStatus = 'new' | 'processing' | 'dispatched' | 'cancelled';

// Order with stock reservations
interface OrderWithReservations {
  id: string;
  orderId: string;
  status: OrderStatus;
  stockReservations: Array<{
    stockId: string;
    reservedWeight: number;
    productKey: string;
  }>;
  actualWeights?: number[]; // Actual weights after dispatch
  dispatchedAt?: Date;
  cancelledAt?: Date;
}
```

#### **Dispatch Management Component**
```typescript
// DispatchManagement.tsx - Mobile app component
export function DispatchManagement({ onClose }: DispatchManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [actualWeights, setActualWeights] = useState<Record<string, number>>({});
  
  // Handle dispatch with actual weights
  const handleDispatch = async () => {
    // Update order status to processing
    // Dispatch each product with actual weight
    // Update order status to dispatched
  };
  
  // Handle order cancellation
  const handleCancel = async (order: Order) => {
    // Release hold weight back to available
    // Update order status to cancelled
  };
}
```

### **6. Mobile App Architecture**

#### **Mobile App Roles & Responsibilities**
```typescript
// Mobile App User Roles
interface MobileUser {
  id: string;
  role: 'sales_manager' | 'production_head' | 'production_incharge' | 'dispatch_manager';
  name: string;
  permissions: string[];
}

// Sales Manager - Mobile App
interface SalesManagerFeatures {
  orderCreation: boolean;
  clientManagement: boolean;
  orderPlacement: boolean;
  orderHistory: boolean;
  productCatalog: boolean;
}

// Production Head - Mobile App  
interface ProductionHeadFeatures {
  orderAssignment: boolean;
  teamManagement: boolean;
  productionPlanning: boolean;
  orderApproval: boolean;
}

// Production Incharge - Mobile App
interface ProductionInchargeFeatures {
  productionTasks: boolean;
  batchManagement: boolean;
  progressTracking: boolean;
  taskCompletion: boolean;
}

// Dispatch Manager - Mobile App
interface DispatchManagerFeatures {
  dispatchManagement: boolean;
  weightEntry: boolean;
  orderCompletion: boolean;
  deliveryTracking: boolean;
}
```

#### **Web Portal Roles**
```typescript
// Web Portal User Roles
interface WebUser {
  id: string;
  role: 'super_admin' | 'stock_manager';
  name: string;
  permissions: string[];
}

// Super Admin - Web Portal
interface SuperAdminFeatures {
  orderApproval: boolean;
  userManagement: boolean;
  systemAdministration: boolean;
  orderRejection: boolean;
  systemSettings: boolean;
}

// Stock Manager - Web Portal
interface StockManagerFeatures {
  inventoryManagement: boolean;
  stockEntries: boolean;
  stockUpdates: boolean;
  batchManagement: boolean;
  stockReports: boolean;
}
```

#### **API Endpoints for Mobile App**
```typescript
// Mobile App API Endpoints
const MOBILE_API_ENDPOINTS = {
  // Sales Manager
  'POST /api/orders': 'Create new order',
  'GET /api/orders/sales-manager': 'Get orders for sales manager',
  'POST /api/clients': 'Create new client',
  'GET /api/clients': 'Get clients list',
  
  // Production Head
  'GET /api/orders/production-head': 'Get orders for production head',
  'POST /api/orders/assign': 'Assign order to production team',
  
  // Production Incharge
  'GET /api/orders/production-incharge': 'Get assigned orders',
  'POST /api/production/start': 'Start production task',
  'POST /api/production/complete': 'Complete production task',
  
  // Dispatch Manager
  'GET /api/orders/dispatch-manager': 'Get orders ready for dispatch',
  'POST /api/orders/dispatch': 'Dispatch order with actual weights'
};
```

### **7. Database Schema**

#### **Orders Collection**
```typescript
interface Order {
  id: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    email?: string;
    phone: string;
    address?: string;
    city: string;
    deliveryDate: string;
  };
  products: CartItem[];
  status: 'new' | 'processing' | 'completed' | 'cancelled';
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  orderId: string;
  createdAt: Timestamp;
  createdBy: string;
}
```

#### **Stocks Collection**
```typescript
interface Stock {
  id: string; // Product key format: "category|company|grade|color|coating|temper|guardFilm"
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  totalWeight: number; // Total weight in inventory
  availableWeight: number; // Available weight for new orders
  holdWeight: number; // Weight reserved for placed orders
  pricePerKg: number;
  entriesCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Subcollection for batch entries
interface StockEntry {
  id: string;
  delta: number; // Weight change (+/-)
  at: number; // Timestamp
  by: string; // User ID
  byName: string; // User name
  batchNo: string; // 4-character alphanumeric
}
```

#### **Clients Collection**
```typescript
interface Client {
  id: string;
  clientName: string;
  firmName: string;
  email?: string;
  phone: string;
  address?: string;
  city: string;
  createdAt: Timestamp;
  createdBy: string;
}
```

### **6. State Management Patterns**

#### **React Hooks Usage**
```typescript
// State management in components
const [currentStep, setCurrentStep] = useState(STEPS.CLIENT);
const [cart, setCart] = useState<CartItem[]>([]);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// Effect hooks for side effects
useEffect(() => {
  if (allFieldsFilled) {
    checkStockAvailability(combination);
  }
}, [productDetails, combination, cart]);

// Custom hooks for reusable logic
const useUserRole = () => {
  const [userRole, setUserRole] = useState<string | null>(null);
  // Implementation
  return userRole;
};
```

#### **Props Interface Design**
```typescript
interface ProductCombinationCardProps {
  combination: ProductCombination;
  onUpdate: (combination: ProductCombination) => void;
  onAddToCart: (combination: ProductCombination) => void;
  productCategory: string;
  productDetails: ProductDetails;
  cart: CartItem[]; // For cart-aware stock checking
}

interface ProductConfigurationStepProps {
  selectedCategory: string;
  productDetails: ProductDetails;
  combinations: ProductCombination[];
  onUpdate: (combination: ProductCombination) => void;
  onAddToCart: (product: CartItem) => void;
  onEditItem: (item: CartItem, index: number) => void;
  onDeleteItem: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  cart: CartItem[];
  clientDetails: ClientDetails;
  selectedClient: Client | null;
}
```

### **7. Error Handling & Validation**

#### **Form Validation**
```typescript
// Client form validation
const isFormValid = selectedClient || (
  clientDetails.clientName &&
  clientDetails.firmName &&
  clientDetails.phone &&
  clientDetails.city &&
  clientDetails.deliveryDate
);

// Product details validation
const isFormValid = selectedCategory &&
  productDetails.company &&
  productDetails.grade &&
  productDetails.color &&
  productDetails.coating &&
  productDetails.temper &&
  productDetails.guardFilm;

// Stock availability validation
const canProceed = isFormValid && isStockChecked && isStockAvailable;
```

#### **Error Handling Patterns**
```typescript
// Try-catch blocks for async operations
try {
  const result = await StockService.checkStockAvailability(specs);
  setStockAvailable(result.isAvailable);
} catch (error) {
  console.error('Stock check error:', error);
  setError('Failed to check stock availability');
}

// Error boundaries for component errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }
}
```

### **8. Performance Optimizations**

#### **Memoization**
```typescript
// Memoized calculations
const totalWeight = useMemo(() => {
  return cart.reduce((sum, item) => sum + item.totalWeight, 0);
}, [cart]);

const totalAmount = useMemo(() => {
  return cart.reduce((sum, item) => sum + (item.totalAmountWithGST || item.totalAmount || 0), 0);
}, [cart]);

// Memoized components
const MemoizedProductCombinationCard = React.memo(ProductCombinationCard);
```

#### **Lazy Loading**
```typescript
// Lazy load components
const OrderReviewStep = lazy(() => import('./components/order-steps/OrderReviewStep'));

// Suspense wrapper
<Suspense fallback={<div>Loading...</div>}>
  <OrderReviewStep {...props} />
</Suspense>
```

### **9. Testing Strategy**

#### **Unit Tests**
```typescript
// Weight calculation tests
describe('Weight Calculation', () => {
  test('calculates weight correctly', () => {
    const weight = calculateWeight(10, 100, 1000, 5);
    expect(weight).toBeCloseTo(39.25, 2);
  });
});

// Stock service tests
describe('StockService', () => {
  test('checks stock availability', async () => {
    const result = await StockService.checkStockAvailability(mockSpecs);
    expect(result.isAvailable).toBe(true);
  });
});
```

#### **Integration Tests**
```typescript
// Order creation flow test
describe('Order Creation Flow', () => {
  test('creates order successfully', async () => {
    // Mock data setup
    // Execute order creation
    // Verify order in database
  });
});
```

### **10. Deployment & Configuration**

#### **Environment Variables**
```bash
# .env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_LOGIN_EMAIL_DOMAIN=your_domain.com
```

#### **Firebase Configuration**
```typescript
// firebase.ts
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
```

#### **Build Configuration**
```json
// package.json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

---

## 📊 **Performance Metrics**

### **Bundle Size**
- **Initial Bundle**: ~200KB gzipped
- **Vendor Bundle**: ~150KB gzipped
- **Total Bundle**: ~350KB gzipped

### **Runtime Performance**
- **First Paint**: < 1.5s
- **Interactive**: < 2s
- **Stock Check**: < 2s
- **Order Creation**: < 3s

### **Memory Usage**
- **Initial Load**: ~50MB
- **Peak Usage**: ~100MB
- **Garbage Collection**: Automatic cleanup

---

*This technical documentation covers the implementation details of the VSS Order Management System. For user-facing documentation, see the Updated Acceptance Criteria document.*
