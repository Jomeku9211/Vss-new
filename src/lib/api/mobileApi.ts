// Mobile App API Endpoints
// This file contains the API endpoints that will be used by the mobile app

export interface MobileOrder {
  id: string;
  orderId: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    email: string;
    phone: string;
    address: string;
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
    thickness: number; // in mm
    width: number; // in mm
    length: number; // in mm
    pieces: string;
    totalWeight: number;
    rate: string;
    includeGST: boolean;
    totalAmount: number;
    totalAmountWithGST: number;
    pricePerKg: number;
  }>;
  status: 'pending_approval' | 'approved' | 'assigned' | 'in_production' | 'ready_for_dispatch' | 'dispatched' | 'cancelled';
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  createdAt: any;
  approvalWorkflow: {
    currentStatus: string;
    submittedAt: any;
    submittedBy: string;
    submittedByName: string;
    approvalHistory: Array<{
      status: string;
      timestamp: any;
      actionBy: string;
      actionByName: string;
      notes: string;
    }>;
  };
  productionAssignment: {
    assignedTo: string | null;
    assignedAt: any | null;
    assignedBy: string | null;
    productionIncharge: string | null;
    dispatchManager: string | null;
  };
}

export interface MobileClient {
  id: string;
  clientName: string;
  firmName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  createdAt: any;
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
  totalWeight: number;
  availableWeight: number;
  holdWeight: number;
  pricePerKg: number;
  entriesCount: number;
}

// API Endpoints for Mobile App
export const MOBILE_API_ENDPOINTS = {
  // Sales Manager Endpoints
  'POST /api/orders': 'Create new order',
  'GET /api/orders/sales-manager': 'Get orders for sales manager',
  'POST /api/clients': 'Create new client',
  'GET /api/clients': 'Get clients list',
  'GET /api/stocks': 'Get available stocks for order creation',
  
  // Production Head Endpoints
  'GET /api/orders/production-head': 'Get orders for production head',
  'POST /api/orders/assign': 'Assign order to production team',
  'POST /api/orders/approve': 'Approve order',
  'POST /api/orders/reject': 'Reject order',
  
  // Production Incharge Endpoints
  'GET /api/orders/production-incharge': 'Get assigned orders',
  'POST /api/production/start': 'Start production task',
  'POST /api/production/complete': 'Complete production task',
  'GET /api/stocks/batches': 'Get available batches for production',
  
  // Dispatch Manager Endpoints
  'GET /api/orders/dispatch-manager': 'Get orders ready for dispatch',
  'POST /api/orders/dispatch': 'Dispatch order with actual weights',
  'POST /api/orders/complete': 'Mark order as completed',
  
  // Common Endpoints
  'GET /api/orders/:id': 'Get specific order details',
  'PUT /api/orders/:id/status': 'Update order status',
  'GET /api/orders/status/:status': 'Get orders by status'
};

// Order Status Flow
export const ORDER_STATUS_FLOW = {
  'pending_approval': {
    description: 'Order submitted and waiting for approval',
    nextStatuses: ['approved', 'cancelled'],
    roles: ['super_admin', 'production_head']
  },
  'approved': {
    description: 'Order approved and ready for assignment',
    nextStatuses: ['assigned', 'cancelled'],
    roles: ['production_head']
  },
  'assigned': {
    description: 'Order assigned to production team',
    nextStatuses: ['in_production', 'cancelled'],
    roles: ['production_incharge']
  },
  'in_production': {
    description: 'Order is being processed in production',
    nextStatuses: ['ready_for_dispatch', 'cancelled'],
    roles: ['production_incharge']
  },
  'ready_for_dispatch': {
    description: 'Order ready for dispatch',
    nextStatuses: ['dispatched', 'cancelled'],
    roles: ['dispatch_manager']
  },
  'dispatched': {
    description: 'Order has been dispatched',
    nextStatuses: [],
    roles: []
  },
  'cancelled': {
    description: 'Order has been cancelled',
    nextStatuses: [],
    roles: []
  }
};

// Mobile App User Roles
export const MOBILE_USER_ROLES = {
  SALES_MANAGER: 'sales_manager',
  PRODUCTION_HEAD: 'production_head',
  PRODUCTION_INCHARGE: 'production_incharge',
  DISPATCH_MANAGER: 'dispatch_manager'
};

// Web Portal User Roles
export const WEB_USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  STOCK_MANAGER: 'stock_manager'
};

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: string;
}

// Order Creation Request
export interface CreateOrderRequest {
  clientDetails: {
    clientName: string;
    firmName: string;
    email: string;
    phone: string;
    address: string;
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
    thickness: number; // in mm
    width: number; // in mm
    length: number; // in mm
    pieces: string;
    rate: string;
    includeGST: boolean;
  }>;
}

// Order Assignment Request
export interface AssignOrderRequest {
  orderId: string;
  productionIncharge: string;
  dispatchManager: string;
  notes?: string;
}

// Production Task Request
export interface ProductionTaskRequest {
  orderId: string;
  productIndex: number;
  batchId: string;
  weightTaken: number;
  notes?: string;
}

// Dispatch Request
export interface DispatchRequest {
  orderId: string;
  actualWeights: Array<{
    productIndex: number;
    actualWeight: number;
  }>;
  notes?: string;
}
