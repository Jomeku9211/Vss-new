import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBvOkBwJ1TT1t1X0Q9QZ8UvWxYzA1B2C3D4",
  authDomain: "vss-new-fe.firebaseapp.com",
  projectId: "vss-new-fe",
  storageBucket: "vss-new-fe.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef1234567890"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample client data
const sampleClients = [
  {
    clientName: 'Vikram Sharma',
    firmName: 'Sharma Steel Works',
    email: 'vikram@sharmasteel.com',
    phone: '9876543210',
    address: '123 Industrial Area',
    city: 'Mumbai',
    deliveryDate: '2024-01-20'
  },
  {
    clientName: 'Priya Patel',
    firmName: 'Patel Construction',
    email: 'priya@patelconstruction.com',
    phone: '9876543211',
    address: '456 Business Park',
    city: 'Delhi',
    deliveryDate: '2024-01-22'
  },
  {
    clientName: 'Rajesh Kumar',
    firmName: 'Kumar Industries',
    email: 'rajesh@kumarindustries.com',
    phone: '9876543212',
    address: '789 Manufacturing Zone',
    city: 'Bangalore',
    deliveryDate: '2024-01-25'
  },
  {
    clientName: 'Anita Singh',
    firmName: 'Singh Engineering',
    email: 'anita@singhengineering.com',
    phone: '9876543213',
    address: '321 Tech Hub',
    city: 'Pune',
    deliveryDate: '2024-01-28'
  },
  {
    clientName: 'Suresh Reddy',
    firmName: 'Reddy Metals',
    email: 'suresh@reddymetals.com',
    phone: '9876543214',
    address: '654 Steel Complex',
    city: 'Chennai',
    deliveryDate: '2024-01-30'
  }
];

// Sample product combinations
const sampleProducts = [
  {
    category: 'HR Sheet',
    company: 'JSW',
    grade: 'PRIME',
    color: 'BLUE',
    coating: '70',
    temper: 'FULL HARD',
    guardFilm: 'WITHOUT',
    thickness: '5.0',
    thicknessUnit: 'mm',
    width: '1000',
    widthUnit: 'mm',
    widthFeet: '',
    widthInches: '',
    lengthEntries: [{
      id: 'l1',
      length: '2000',
      pieces: '10',
      unit: 'mm',
      feet: '',
      inches: ''
    }],
    rate: '45.00',
    includeGST: true,
    totalWeight: 25.5,
    totalAmount: 1147.5,
    pricePerKg: 45.00,
    isStockAvailable: true,
    stockMessage: 'Stock available'
  },
  {
    category: 'CR Sheet',
    company: 'TATA',
    grade: 'SECOND',
    color: 'REG',
    coating: '80',
    temper: 'SEMI HARD',
    guardFilm: 'SKYLINE',
    thickness: '3.0',
    thicknessUnit: 'mm',
    widthFeet: '2',
    widthInches: '6',
    widthUnit: 'ft',
    width: '',
    lengthEntries: [{
      id: 'l1',
      feet: '3',
      inches: '0',
      pieces: '15',
      unit: 'ft',
      length: ''
    }],
    rate: '42.00',
    includeGST: false,
    totalWeight: 18.2,
    totalAmount: 764.4,
    pricePerKg: 42.00,
    isStockAvailable: true,
    stockMessage: 'Stock available'
  },
  {
    category: 'GP Coil',
    company: 'AMNS',
    grade: 'PRIME',
    color: 'YELLOW',
    coating: '100',
    temper: 'SOFT',
    guardFilm: 'HINDUSTAN',
    thickness: '2.5',
    thicknessUnit: 'mm',
    width: '1200',
    widthUnit: 'mm',
    widthFeet: '',
    widthInches: '',
    lengthEntries: [{
      id: 'l1',
      length: '1500',
      pieces: '20',
      unit: 'mm',
      feet: '',
      inches: ''
    }],
    rate: '48.00',
    includeGST: true,
    totalWeight: 35.3,
    totalAmount: 1694.4,
    pricePerKg: 48.00,
    isStockAvailable: true,
    stockMessage: 'Stock available'
  }
];

// Order statuses
const orderStatuses = ['new', 'processing', 'pending', 'delivered'];

async function createTestOrders() {
  try {
    console.log('🚀 Creating test orders...');
    
    const ordersToCreate = [];
    
    // Create 10 test orders
    for (let i = 0; i < 10; i++) {
      const client = sampleClients[i % sampleClients.length];
      const product = sampleProducts[i % sampleProducts.length];
      const status = orderStatuses[i % orderStatuses.length];
      
      // Add some variation to the product
      const variedProduct = {
        ...product,
        thickness: (parseFloat(product.thickness) + (i * 0.5)).toString(),
        totalWeight: product.totalWeight + (i * 2.5),
        totalAmount: product.totalAmount + (i * 100),
        rate: (parseFloat(product.rate) + (i * 2)).toFixed(2)
      };
      
      const order = {
        clientDetails: client,
        products: [variedProduct],
        status: status,
        createdAt: serverTimestamp(),
        totalWeight: variedProduct.totalWeight,
        totalAmount: variedProduct.totalAmount,
        totalAmountWithGST: variedProduct.includeGST ? 
          variedProduct.totalAmount * 1.18 : 
          variedProduct.totalAmount,
        orderId: `ORD-${Date.now()}-${i + 1}`
      };
      
      ordersToCreate.push(order);
    }
    
    // Create orders in batch
    console.log(`📝 Creating ${ordersToCreate.length} orders...`);
    
    for (let i = 0; i < ordersToCreate.length; i++) {
      const order = ordersToCreate[i];
      console.log(`Creating order ${i + 1}/${ordersToCreate.length}: ${order.orderId}`);
      
      const docRef = await addDoc(collection(db, 'orders'), order);
      console.log(`✅ Order ${order.orderId} created with ID: ${docRef.id}`);
      
      // Small delay to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('🎉 All test orders created successfully!');
    console.log('📊 Summary:');
    console.log(`- Total orders created: ${ordersToCreate.length}`);
    console.log(`- Clients used: ${sampleClients.length}`);
    console.log(`- Product types: ${sampleProducts.length}`);
    console.log(`- Statuses: ${orderStatuses.join(', ')}`);
    
  } catch (error) {
    console.error('❌ Error creating test orders:', error);
  }
}

// Run the script
createTestOrders();
