// Firebase service for mobile app
import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  limit,
  type DocumentData,
  type QuerySnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { ClientDetails, Order, Stock, ApiResponse } from '../shared/types';

export class FirebaseService {
  // Clients
  static async getClients(): Promise<ApiResponse<ClientDetails[]>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const clientsRef = collection(db, 'clients');
      const snapshot = await getDocs(clientsRef);
      
      const clients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as ClientDetails & { id: string }));
      
      return { success: true, data: clients };
    } catch (error) {
      console.error('Error fetching clients:', error);
      return { 
        success: false, 
        error: 'Failed to fetch clients' 
      };
    }
  }

  static async createClient(clientData: ClientDetails): Promise<ApiResponse<ClientDetails>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const clientsRef = collection(db, 'clients');
      const docRef = await addDoc(clientsRef, {
        ...clientData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      return { 
        success: true, 
        data: { ...clientData, id: docRef.id } as ClientDetails & { id: string }
      };
    } catch (error) {
      console.error('Error creating client:', error);
      return { 
        success: false, 
        error: 'Failed to create client' 
      };
    }
  }

  static async searchClients(query: string): Promise<ApiResponse<ClientDetails[]>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const clientsRef = collection(db, 'clients');
      const q = query(
        clientsRef,
        where('clientName', '>=', query),
        where('clientName', '<=', query + '\uf8ff'),
        limit(20)
      );
      
      const snapshot = await getDocs(q);
      const clients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as ClientDetails & { id: string }));
      
      return { success: true, data: clients };
    } catch (error) {
      console.error('Error searching clients:', error);
      return { 
        success: false, 
        error: 'Failed to search clients' 
      };
    }
  }

  // Orders
  static async getOrders(): Promise<ApiResponse<Order[]>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const ordersRef = collection(db, 'orders');
      const q = query(ordersRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Order & { id: string }));
      
      return { success: true, data: orders };
    } catch (error) {
      console.error('Error fetching orders:', error);
      return { 
        success: false, 
        error: 'Failed to fetch orders' 
      };
    }
  }

  static async createOrder(orderData: any): Promise<ApiResponse<Order>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const ordersRef = collection(db, 'orders');
      const docRef = await addDoc(ordersRef, {
        ...orderData,
        status: 'pending_approval',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        approvalWorkflow: {
          currentStatus: 'submitted',
          submittedAt: new Date().toISOString(),
          submittedBy: 'current-user-id', // This should come from auth
          submittedByName: 'Current User',
          approvalHistory: []
        },
        productionAssignment: {
          assignedTo: null,
          assignedAt: null,
          assignedBy: null,
          productionIncharge: null,
          dispatchManager: null
        }
      });
      
      return { 
        success: true, 
        data: { ...orderData, id: docRef.id } as Order & { id: string }
      };
    } catch (error) {
      console.error('Error creating order:', error);
      return { 
        success: false, 
        error: 'Failed to create order' 
      };
    }
  }

  // Stocks
  static async getStocks(): Promise<ApiResponse<Stock[]>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const stocksRef = collection(db, 'stocks');
      const snapshot = await getDocs(stocksRef);
      
      const stocks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Stock & { id: string }));
      
      return { success: true, data: stocks };
    } catch (error) {
      console.error('Error fetching stocks:', error);
      return { 
        success: false, 
        error: 'Failed to fetch stocks' 
      };
    }
  }

  static async checkStockAvailability(
    product: string,
    company: string,
    grade: string,
    color: string,
    coating: string,
    temper: string,
    guardFilm: string,
    requiredWeight: number
  ): Promise<ApiResponse<{ isAvailable: boolean; availableWeight: number; stockId?: string }>> {
    try {
      if (!db) {
        throw new Error('Firebase not initialized');
      }
      
      const stocksRef = collection(db, 'stocks');
      const q = query(
        stocksRef,
        where('product', '==', product),
        where('company', '==', company),
        where('grade', '==', grade),
        where('color', '==', color),
        where('coating', '==', coating),
        where('temper', '==', temper),
        where('guardFilm', '==', guardFilm)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return { 
          success: true, 
          data: { isAvailable: false, availableWeight: 0 } 
        };
      }
      
      const stock = snapshot.docs[0].data() as Stock;
      const isAvailable = stock.availableWeight >= requiredWeight;
      
      return { 
        success: true, 
        data: { 
          isAvailable, 
          availableWeight: stock.availableWeight,
          stockId: snapshot.docs[0].id
        } 
      };
    } catch (error) {
      console.error('Error checking stock availability:', error);
      return { 
        success: false, 
        error: 'Failed to check stock availability' 
      };
    }
  }
}
