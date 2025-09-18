import { db } from './firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { StockService, ProductSpecs } from './stockService';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface MobileOrder {
  id: string;
  orderId: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    email?: string;
    phone: string;
    address?: string;
    city: string;
    deliveryDate: string;
  };
  products: Array<{
    category: string;
    company: string;
    grade: string;
    color: string;
    coating: string;
    temper: string;
    guardFilm: string;
    thickness: string;
    thicknessUnit: string;
    width: string;
    widthUnit: string;
    widthFeet?: string;
    widthInches?: string;
    lengthEntries: Array<{
      id: string;
      length: string;
      pieces: string;
      unit: string;
      feet?: string;
      inches?: string;
    }>;
    rate: string;
    includeGST: boolean;
    totalWeight: number;
    totalAmount: number;
    pricePerKg: number;
    isStockAvailable: boolean;
    stockMessage?: string;
  }>;
  status: string;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  createdAt: any;
  createdBy: string;
  createdByName: string;
}

export interface MobileStock {
  id: string;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  thickness: number;
  width: number;
  length: number;
  weight: number;
  productKey: string;
  status: string;
  createdAt: any;
  updatedAt: any;
}

export interface MobileClient {
  id: string;
  clientName: string;
  firmName: string;
  email?: string;
  phone: string;
  address?: string;
  city: string;
  createdAt: any;
  createdBy: string;
}

// Mobile API Service
export class MobileApiService {
  // Orders API
  static async createOrder(orderData: Omit<MobileOrder, 'id' | 'createdAt' | 'createdBy' | 'createdByName'>): Promise<ApiResponse<MobileOrder>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      // Check stock availability
      const productSpecs: ProductSpecs[] = orderData.products.map(item => {
        const lengthInMm = item.lengthEntries?.reduce((sum, entry) => {
          if (entry.unit === 'ft') {
            const totalFeet = (parseFloat(entry.feet || '0') + parseFloat(entry.inches || '0') / 12);
            return sum + (totalFeet * 304.8);
          } else {
            return sum + parseFloat(entry.length || '0');
          }
        }, 0) || 0;

        return {
          product: item.category,
          company: item.company,
          grade: item.grade,
          color: item.color,
          coating: item.coating,
          temper: item.temper,
          guardFilm: item.guardFilm,
          thickness: parseFloat(item.thickness),
          width: parseFloat(item.width),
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
        return { 
          success: false, 
          error: `Insufficient stock for: ${unavailableProducts}` 
        };
      }

      // Create order with stock information
      const orderWithStock = {
        ...orderData,
        products: orderData.products.map((item, index) => ({
          ...item,
          pricePerKg: item.pricePerKg || stockCheck.results[index].stockItem?.pricePerKg || 0,
          isStockAvailable: stockCheck.results[index].isAvailable,
          stockMessage: stockCheck.results[index].message
        })),
        createdAt: serverTimestamp(),
        createdBy: 'mobile-user', // This should be the actual user ID
        createdByName: 'Mobile User' // This should be the actual user name
      };

      const docRef = await addDoc(collection(db, 'orders'), orderWithStock);
      
      return {
        success: true,
        data: {
          id: docRef.id,
          ...orderWithStock
        } as MobileOrder,
        message: 'Order created successfully'
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to create order'
      };
    }
  }

  static async getOrders(userId?: string, limitCount: number = 50): Promise<ApiResponse<MobileOrder[]>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      let q = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      if (userId) {
        q = query(
          collection(db, 'orders'),
          where('createdBy', '==', userId),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );
      }

      const snapshot = await getDocs(q);
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];

      return {
        success: true,
        data: orders
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch orders'
      };
    }
  }

  static async getOrderById(orderId: string): Promise<ApiResponse<MobileOrder>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      const q = query(
        collection(db, 'orders'),
        where('orderId', '==', orderId)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return { success: false, error: 'Order not found' };
      }

      const order = {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data()
      } as MobileOrder;

      return {
        success: true,
        data: order
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch order'
      };
    }
  }

  static async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<MobileOrder>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      const q = query(
        collection(db, 'orders'),
        where('orderId', '==', orderId)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return { success: false, error: 'Order not found' };
      }

      const orderRef = doc(db, 'orders', snapshot.docs[0].id);
      await updateDoc(orderRef, {
        status,
        updatedAt: serverTimestamp()
      });

      return {
        success: true,
        message: 'Order status updated successfully'
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to update order status'
      };
    }
  }

  // Stocks API
  static async getStocks(limitCount: number = 100): Promise<ApiResponse<MobileStock[]>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      const q = query(
        collection(db, 'stocks'),
        where('status', '==', 'active'),
        orderBy('updatedAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      const stocks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];

      return {
        success: true,
        data: stocks
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch stocks'
      };
    }
  }

  static async searchStocks(searchTerm: string, limitCount: number = 50): Promise<ApiResponse<MobileStock[]>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      // For now, we'll get all stocks and filter client-side
      // In a production app, you'd want to use Algolia or similar for better search
      const q = query(
        collection(db, 'stocks'),
        where('status', '==', 'active'),
        orderBy('updatedAt', 'desc'),
        limit(200) // Get more to filter
      );

      const snapshot = await getDocs(q);
      const allStocks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];

      const filteredStocks = allStocks.filter(stock => 
        stock.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.color.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, limitCount);

      return {
        success: true,
        data: filteredStocks
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to search stocks'
      };
    }
  }

  static async checkStockAvailability(productSpecs: ProductSpecs[]): Promise<ApiResponse<any>> {
    try {
      const result = await StockService.checkMultipleProducts(productSpecs);
      return {
        success: true,
        data: result
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to check stock availability'
      };
    }
  }

  // Clients API
  static async getClients(limitCount: number = 100): Promise<ApiResponse<MobileClient[]>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      const q = query(
        collection(db, 'clients'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      const clients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileClient[];

      return {
        success: true,
        data: clients
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch clients'
      };
    }
  }

  static async createClient(clientData: Omit<MobileClient, 'id' | 'createdAt' | 'createdBy'>): Promise<ApiResponse<MobileClient>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      const clientWithMeta = {
        ...clientData,
        createdAt: serverTimestamp(),
        createdBy: 'mobile-user' // This should be the actual user ID
      };

      const docRef = await addDoc(collection(db, 'clients'), clientWithMeta);
      
      return {
        success: true,
        data: {
          id: docRef.id,
          ...clientWithMeta
        } as MobileClient,
        message: 'Client created successfully'
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to create client'
      };
    }
  }

  static async searchClients(searchTerm: string, limitCount: number = 50): Promise<ApiResponse<MobileClient[]>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      // Get all clients and filter client-side
      const q = query(
        collection(db, 'clients'),
        orderBy('createdAt', 'desc'),
        limit(200)
      );

      const snapshot = await getDocs(q);
      const allClients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileClient[];

      const filteredClients = allClients.filter(client => 
        client.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.firmName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase()))
      ).slice(0, limitCount);

      return {
        success: true,
        data: filteredClients
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to search clients'
      };
    }
  }

  // Dashboard API
  static async getDashboardStats(): Promise<ApiResponse<any>> {
    try {
      if (!db) {
        return { success: false, error: 'Database not available' };
      }

      // Get counts for different collections
      const [stocksSnapshot, ordersSnapshot, clientsSnapshot] = await Promise.all([
        getDocs(query(collection(db, 'stocks'), where('status', '==', 'active'))),
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'clients'))
      ]);

      const totalStocks = stocksSnapshot.size;
      const totalOrders = ordersSnapshot.size;
      const totalClients = clientsSnapshot.size;

      // Calculate total weight and revenue
      let totalWeight = 0;
      let totalRevenue = 0;
      let pendingOrders = 0;

      stocksSnapshot.docs.forEach(doc => {
        const data = doc.data();
        totalWeight += data.weight || 0;
      });

      ordersSnapshot.docs.forEach(doc => {
        const data = doc.data();
        totalRevenue += data.totalAmount || 0;
        if (data.status === 'new' || data.status === 'pending') {
          pendingOrders++;
        }
      });

      // Calculate this month's data
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      let ordersThisMonth = 0;
      let revenueThisMonth = 0;

      ordersSnapshot.docs.forEach(doc => {
        const data = doc.data();
        const orderDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
        if (orderDate >= startOfMonth) {
          ordersThisMonth++;
          revenueThisMonth += data.totalAmount || 0;
        }
      });

      const stats = {
        totalStocks,
        totalOrders,
        totalClients,
        totalWeight,
        totalRevenue,
        ordersThisMonth,
        revenueThisMonth,
        pendingOrders
      };

      return {
        success: true,
        data: stats
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch dashboard stats'
      };
    }
  }
}
