import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';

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

async function testOrderCreation() {
  try {
    console.log('🧪 Testing order creation...');
    
    // Create a test order
    const testOrder = {
      clientDetails: {
        clientName: 'Test Client',
        firmName: 'Test Firm',
        email: 'test@example.com',
        phone: '1234567890',
        address: 'Test Address',
        city: 'Test City',
        deliveryDate: '2024-01-15'
      },
      products: [{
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
          id: 'test_l1',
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
      }],
      status: 'new',
      createdAt: serverTimestamp(),
      totalWeight: 25.5,
      totalAmount: 1147.5,
      totalAmountWithGST: 1353.05,
      orderId: `TEST-ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };

    console.log('📝 Creating test order:', testOrder.orderId);
    const docRef = await addDoc(collection(db, 'orders'), testOrder);
    console.log('✅ Order created successfully with ID:', docRef.id);

    // Verify the order was created
    console.log('🔍 Verifying order in database...');
    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(1));
    const querySnapshot = await getDocs(ordersQuery);
    
    if (!querySnapshot.empty) {
      const latestOrder = querySnapshot.docs[0].data();
      console.log('✅ Latest order found:', {
        orderId: latestOrder.orderId,
        clientName: latestOrder.clientDetails.clientName,
        totalAmount: latestOrder.totalAmount,
        productCount: latestOrder.products.length
      });
    } else {
      console.log('❌ No orders found in database');
    }

  } catch (error) {
    console.error('❌ Error testing order creation:', error);
  }
}

// Run the test
testOrderCreation();
