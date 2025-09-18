import { 
  Order, 
  ClientDetails, 
  Stock, 
  CreateOrderRequest, 
  AssignOrderRequest, 
  ProductionTaskRequest, 
  DispatchRequest,
  ApiResponse 
} from '../types';
import { AuthService } from './AuthService';
import { FirebaseService } from '../../mobile-web/firebaseService';

// Use env for API base, mock when not provided
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';
const IS_MOCK = false; // ALWAYS use real Firebase data - NO MOCK DATA

export class ApiService {
  private static async getHeaders(): Promise<HeadersInit> {
    const token = AuthService.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  // Authentication API
  static async login(email: string, password: string): Promise<ApiResponse<any>> {
    console.log('🚀 ApiService.login: Using mock authentication (Firebase Auth restricted)');
    // Always use mock authentication since Firebase Auth is restricted
    return { success: true, data: { token: 'dev-token' } } as any;
  }

  // Orders API
  static async createOrder(orderData: CreateOrderRequest): Promise<ApiResponse<Order>> {
    console.log('🚀 ApiService.createOrder: Creating order in Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.createOrder(orderData);
      console.log('🔥 Firebase create order result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error creating order in Firebase:', error);
      return {
        success: false,
        error: 'Failed to create order in Firebase',
      };
    }
  }

  static async getOrders(): Promise<ApiResponse<Order[]>> {
    console.log('🚀 ApiService.getOrders: Loading orders from Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.getOrders();
      console.log('🔥 Firebase orders result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error fetching orders from Firebase:', error);
      return {
        success: false,
        error: 'Failed to fetch orders from Firebase',
      };
    }
  }

  static async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    console.log('🚀 ApiService.getOrderById: Loading order from Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.getOrderById(orderId);
      console.log('🔥 Firebase order result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error fetching order from Firebase:', error);
      return {
        success: false,
        error: 'Failed to fetch order from Firebase',
      };
    }
  }

  static async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: await this.getHeaders(),
        body: JSON.stringify({ status }),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update order status',
      };
    }
  }

  // Clients API
  static async getClients(): Promise<ApiResponse<ClientDetails[]>> {
    console.log('🚀🚀🚀 ApiService.getClients: Loading clients from Firebase');
    
    try {
      // Use Firebase service for real data
      console.log('🚀🚀🚀 ApiService.getClients: Calling FirebaseService.getClients()');
      const result = await FirebaseService.getClients();
      console.log('🚀🚀🚀 ApiService.getClients: Firebase result:', result);
      console.log('🚀🚀🚀 ApiService.getClients: Result success:', result.success);
      console.log('🚀🚀🚀 ApiService.getClients: Result data length:', result.data?.length);
      return result;
    } catch (error) {
      console.error('🚀🚀🚀 Error fetching clients from Firebase:', error);
      return {
        success: false,
        error: 'Failed to fetch clients from Firebase',
      };
    }
  }

  static async createClient(clientData: ClientDetails): Promise<ApiResponse<ClientDetails>> {
    console.log('🚀 ApiService.createClient: Creating client in Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.createClient(clientData);
      console.log('🔥 Firebase create result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error creating client in Firebase:', error);
      return {
        success: false,
        error: 'Failed to create client in Firebase',
      };
    }
  }

  static async searchClients(query: string): Promise<ApiResponse<ClientDetails[]>> {
    console.log('🚀 ApiService.searchClients: Searching clients in Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.searchClients(query);
      console.log('🔥 Firebase search result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error searching clients in Firebase:', error);
      return {
        success: false,
        error: 'Failed to search clients in Firebase',
      };
    }
  }

  // Stocks API
  static async getStocks(): Promise<ApiResponse<Stock[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/stocks`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch stocks',
      };
    }
  }

  static async searchStocks(criteria: any): Promise<ApiResponse<Stock[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const queryParams = new URLSearchParams(criteria).toString();
      const response = await fetch(`${API_BASE_URL}/stocks/search?${queryParams}`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to search stocks',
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
    if (IS_MOCK) {
      return { success: true, data: { isAvailable: true, availableWeight: 1000 } };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/stocks/check-availability`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify({
          product,
          company,
          grade,
          color,
          coating,
          temper,
          guardFilm,
          requiredWeight,
        }),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to check stock availability',
      };
    }
  }

  // Check stock availability at product category level (without dimensions)
  static async checkProductCategoryAvailability(
    product: string,
    company: string,
    grade: string,
    color: string,
    coating: string,
    temper: string,
    guardFilm: string
  ): Promise<ApiResponse<{ isAvailable: boolean; message: string; availableVariants?: number }>> {
    console.log('🚀 ApiService.checkProductCategoryAvailability: Checking stock in Firebase');
    
    try {
      // Use Firebase service for real data
      const result = await FirebaseService.checkProductCategoryAvailability(
        product, company, grade, color, coating, temper, guardFilm
      );
      console.log('🔥 Firebase stock check result:', result);
      return result;
    } catch (error) {
      console.error('🔥 Error checking stock in Firebase:', error);
      return {
        success: false,
        error: 'Failed to check product category availability in Firebase',
      };
    }
  }

  // Role-specific API calls
  static async getOrdersForSalesManager(): Promise<ApiResponse<Order[]>> {
    return this.getOrders();
  }

  static async getOrdersForProductionHead(): Promise<ApiResponse<Order[]>> {
    return this.getOrders();
  }

  static async getOrdersForProductionIncharge(): Promise<ApiResponse<Order[]>> {
    return this.getOrders();
  }

  static async getOrdersForDispatchManager(): Promise<ApiResponse<Order[]>> {
    return this.getOrders();
  }

  // Production Head APIs
  static async approveOrder(orderId: string): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/approve`, {
        method: 'POST',
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to approve order',
      };
    }
  }

  static async rejectOrder(orderId: string, reason: string): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/reject`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify({ reason }),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to reject order',
      };
    }
  }

  static async assignOrder(assignment: AssignOrderRequest): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/orders/assign`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify(assignment),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to assign order',
      };
    }
  }

  // Team Management APIs
  static async getTeamMembers(): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/team/members`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch team members',
      };
    }
  }

  static async getProductionIncharges(): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/team/production-incharges`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch production incharges',
      };
    }
  }

  static async getDispatchManagers(): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/team/dispatch-managers`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch dispatch managers',
      };
    }
  }

  // Production Incharge APIs
  static async getAssignedOrders(): Promise<ApiResponse<Order[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/assigned-orders`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch assigned orders',
      };
    }
  }

  static async getAvailableOrders(): Promise<ApiResponse<Order[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/available-orders`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch available orders',
      };
    }
  }

  static async getMyTasks(): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/my-tasks`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch my tasks',
      };
    }
  }

  static async pickProduct(pickRequest: {
    orderId: string;
    productId: string;
    batchId: string;
    weightTaken: number;
  }): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/pick-product`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify(pickRequest),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to pick product',
      };
    }
  }

  static async getPickedProducts(orderId: string): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/picked-products/${orderId}`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch picked products',
      };
    }
  }

  static async getAvailableBatches(productId: string): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/available-batches/${productId}`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch available batches',
      };
    }
  }

  static async startProductionTask(task: {
    orderId: string;
    pickedProductId: string;
    batchId: string;
  }): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/start-task`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify(task),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to start production task',
      };
    }
  }

  static async completeProductionTask(task: {
    orderId: string;
    pickedProductId: string;
    actualWeight: number;
  }): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/production/complete-task`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify(task),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to complete production task',
      };
    }
  }

  static async getStockBatches(stockId: string): Promise<ApiResponse<any[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/stocks/${stockId}/batches`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch stock batches',
      };
    }
  }

  // Dispatch Manager APIs
  static async getAssignedOrdersForDispatch(): Promise<ApiResponse<Order[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dispatch/assigned-orders`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch assigned orders for dispatch',
      };
    }
  }

  static async getAvailableOrdersForDispatch(): Promise<ApiResponse<Order[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dispatch/available-orders`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch available orders for dispatch',
      };
    }
  }

  static async getReadyForDispatchOrders(): Promise<ApiResponse<Order[]>> {
    if (IS_MOCK) {
      return { success: true, data: [] };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dispatch/ready-orders`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch ready for dispatch orders',
      };
    }
  }

  static async completeDispatch(dispatchData: {
    orderId: string;
    productWeights: Array<{
      productId: string;
      originalWeight: number;
      actualWeight: number;
      weightDifference: number;
    }>;
  }): Promise<ApiResponse<void>> {
    if (IS_MOCK) {
      return { success: true } as any;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dispatch/complete`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify(dispatchData),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to complete dispatch',
      };
    }
  }

  static async generateDispatchPDF(orderId: string): Promise<ApiResponse<string>> {
    if (IS_MOCK) {
      return { success: true, data: '' };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dispatch/${orderId}/pdf`, {
        method: 'POST',
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to generate dispatch PDF',
      };
    }
  }

  // Dashboard API
  static async getDashboardStats(): Promise<ApiResponse<any>> {
    if (IS_MOCK) {
      return { success: true, data: { totalOrders: 0, pending: 0, approved: 0 } };
    }
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
        headers: await this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch dashboard stats',
      };
    }
  }
}
