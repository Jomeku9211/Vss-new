import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  addDoc, 
  serverTimestamp,
  getDocs,
  getDoc
} from 'firebase/firestore';
import { MobileOrder, CreateOrderRequest, AssignOrderRequest, ProductionTaskRequest, DispatchRequest } from '../api/mobileApi';
import { UnitConverter } from '../unitConverter';
import { StockService } from '../stockService';

export class OrderService {
  // Create a new order (Sales Manager)
  static async createOrder(request: CreateOrderRequest, userId: string, userName: string): Promise<MobileOrder> {
    if (!db) throw new Error('Database not initialized');

    try {
      // Check stock availability
      const productSpecs = request.products.map(product => ({
        product: product.category,
        company: product.company,
        grade: product.grade,
        color: product.color,
        coating: product.coating,
        temper: product.temper,
        guardFilm: product.guardFilm,
        thickness: product.thickness,
        width: product.width,
        length: product.length,
        weight: 0 // Will be calculated
      }));

      const stockCheck = await StockService.checkMultipleProducts(productSpecs);
      
      if (!stockCheck.allAvailable) {
        throw new Error('Insufficient stock for some products');
      }

      // Calculate weights and amounts
      const productsWithWeights = request.products.map((product, index) => {
        const weight = StockService.calculateWeight(
          product.thickness,
          product.width,
          product.length,
          parseInt(product.pieces)
        );
        
        const rate = parseFloat(product.rate);
        const totalAmount = weight * rate;
        const totalAmountWithGST = product.includeGST ? totalAmount * 1.18 : totalAmount;

        return {
          ...product,
          totalWeight: weight,
          totalAmount,
          totalAmountWithGST,
          pricePerKg: rate
        };
      });

      const totalWeight = productsWithWeights.reduce((sum, p) => sum + p.totalWeight, 0);
      const totalAmount = productsWithWeights.reduce((sum, p) => sum + p.totalAmount, 0);
      const totalAmountWithGST = productsWithWeights.reduce((sum, p) => sum + p.totalAmountWithGST, 0);

      // Generate order ID
      const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      // Create order data
      const orderData = {
        orderId,
        clientDetails: request.clientDetails,
        products: productsWithWeights,
        status: 'pending_approval',
        totalWeight,
        totalAmount,
        totalAmountWithGST,
        createdAt: serverTimestamp(),
        approvalWorkflow: {
          currentStatus: 'pending_approval',
          submittedAt: serverTimestamp(),
          submittedBy: userId,
          submittedByName: userName,
          approvalHistory: [{
            status: 'pending_approval',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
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

      // Reserve stock for each product
      const reservationResults = await Promise.all(
        productsWithWeights.map(async (product, index) => {
          const stockItem = stockCheck.results[index].stockItem;
          if (stockItem) {
            return await StockService.reserveWeightForOrder(stockItem.id, product.totalWeight);
          }
          return false;
        })
      );

      if (!reservationResults.every(result => result)) {
        throw new Error('Failed to reserve stock for some products');
      }

      // Save order to database
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      
      return {
        id: docRef.id,
        ...orderData
      } as MobileOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  // Get orders for Sales Manager
  static async getOrdersForSalesManager(userId: string): Promise<MobileOrder[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'orders'),
        where('approvalWorkflow.submittedBy', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];
    } catch (error) {
      console.error('Error fetching orders for sales manager:', error);
      throw error;
    }
  }

  // Get orders for Production Head
  static async getOrdersForProductionHead(): Promise<MobileOrder[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'orders'),
        where('status', 'in', ['pending_approval', 'approved']),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];
    } catch (error) {
      console.error('Error fetching orders for production head:', error);
      throw error;
    }
  }

  // Get orders for Production Incharge
  static async getOrdersForProductionIncharge(userId: string): Promise<MobileOrder[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'orders'),
        where('productionAssignment.productionIncharge', '==', userId),
        where('status', 'in', ['assigned', 'in_production']),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];
    } catch (error) {
      console.error('Error fetching orders for production incharge:', error);
      throw error;
    }
  }

  // Get orders for Dispatch Manager
  static async getOrdersForDispatchManager(): Promise<MobileOrder[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'orders'),
        where('status', 'in', ['ready_for_dispatch', 'dispatched']),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];
    } catch (error) {
      console.error('Error fetching orders for dispatch manager:', error);
      throw error;
    }
  }

  // Approve order (Production Head)
  static async approveOrder(orderId: string, userId: string, userName: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', orderId);
      
      await updateDoc(orderRef, {
        status: 'approved',
        'approvalWorkflow.currentStatus': 'approved',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'approved',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: 'Order approved by production head'
          }
        ]
      });
    } catch (error) {
      console.error('Error approving order:', error);
      throw error;
    }
  }

  // Reject order (Production Head)
  static async rejectOrder(orderId: string, userId: string, userName: string, reason: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', orderId);
      
      await updateDoc(orderRef, {
        status: 'cancelled',
        'approvalWorkflow.currentStatus': 'cancelled',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'cancelled',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: `Order rejected: ${reason}`
          }
        ]
      });
    } catch (error) {
      console.error('Error rejecting order:', error);
      throw error;
    }
  }

  // Assign order to production team (Production Head)
  static async assignOrder(request: AssignOrderRequest, userId: string, userName: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', request.orderId);
      
      await updateDoc(orderRef, {
        status: 'assigned',
        'productionAssignment.assignedTo': request.productionIncharge,
        'productionAssignment.assignedAt': serverTimestamp(),
        'productionAssignment.assignedBy': userId,
        'productionAssignment.productionIncharge': request.productionIncharge,
        'productionAssignment.dispatchManager': request.dispatchManager,
        'approvalWorkflow.currentStatus': 'assigned',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'assigned',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: `Order assigned to production team. Production Incharge: ${request.productionIncharge}, Dispatch Manager: ${request.dispatchManager}`
          }
        ]
      });
    } catch (error) {
      console.error('Error assigning order:', error);
      throw error;
    }
  }

  // Start production task (Production Incharge)
  static async startProductionTask(request: ProductionTaskRequest, userId: string, userName: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', request.orderId);
      
      await updateDoc(orderRef, {
        status: 'in_production',
        'approvalWorkflow.currentStatus': 'in_production',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'in_production',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: `Production started for product ${request.productIndex + 1}. Batch: ${request.batchId}, Weight: ${request.weightTaken}kg`
          }
        ]
      });
    } catch (error) {
      console.error('Error starting production task:', error);
      throw error;
    }
  }

  // Complete production task (Production Incharge)
  static async completeProductionTask(request: ProductionTaskRequest, userId: string, userName: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', request.orderId);
      
      await updateDoc(orderRef, {
        status: 'ready_for_dispatch',
        'approvalWorkflow.currentStatus': 'ready_for_dispatch',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'ready_for_dispatch',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: `Production completed for product ${request.productIndex + 1}. Batch: ${request.batchId}, Weight: ${request.weightTaken}kg`
          }
        ]
      });
    } catch (error) {
      console.error('Error completing production task:', error);
      throw error;
    }
  }

  // Dispatch order (Dispatch Manager)
  static async dispatchOrder(request: DispatchRequest, userId: string, userName: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', request.orderId);
      
      await updateDoc(orderRef, {
        status: 'dispatched',
        'approvalWorkflow.currentStatus': 'dispatched',
        'approvalWorkflow.approvalHistory': [
          {
            status: 'dispatched',
            timestamp: serverTimestamp(),
            actionBy: userId,
            actionByName: userName,
            notes: `Order dispatched with actual weights: ${request.actualWeights.map(w => `Product ${w.productIndex + 1}: ${w.actualWeight}kg`).join(', ')}`
          }
        ]
      });
    } catch (error) {
      console.error('Error dispatching order:', error);
      throw error;
    }
  }

  // Get order by ID
  static async getOrderById(orderId: string): Promise<MobileOrder | null> {
    if (!db) throw new Error('Database not initialized');

    try {
      const orderRef = doc(db, 'orders', orderId);
      const orderSnap = await getDoc(orderRef);
      
      if (orderSnap.exists()) {
        return {
          id: orderSnap.id,
          ...orderSnap.data()
        } as MobileOrder;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching order by ID:', error);
      throw error;
    }
  }

  // Subscribe to orders (real-time updates)
  static subscribeToOrders(
    userId: string, 
    userRole: string, 
    callback: (orders: MobileOrder[]) => void
  ): () => void {
    if (!db) throw new Error('Database not initialized');

    let q;
    
    switch (userRole) {
      case 'sales_manager':
        q = query(
          collection(db, 'orders'),
          where('approvalWorkflow.submittedBy', '==', userId),
          orderBy('createdAt', 'desc')
        );
        break;
      case 'production_head':
        q = query(
          collection(db, 'orders'),
          where('status', 'in', ['pending_approval', 'approved']),
          orderBy('createdAt', 'desc')
        );
        break;
      case 'production_incharge':
        q = query(
          collection(db, 'orders'),
          where('productionAssignment.productionIncharge', '==', userId),
          where('status', 'in', ['assigned', 'in_production']),
          orderBy('createdAt', 'desc')
        );
        break;
      case 'dispatch_manager':
        q = query(
          collection(db, 'orders'),
          where('status', 'in', ['ready_for_dispatch', 'dispatched']),
          orderBy('createdAt', 'desc')
        );
        break;
      default:
        throw new Error('Invalid user role');
    }

    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileOrder[];
      callback(orders);
    });
  }
}
