# VSS Order Management System - Architecture Overview

## 🏗️ **System Architecture**

### **Platform Distribution**

#### **Web Portal (Desktop)**
- **Super Admin**: Order approval, user management, system administration
- **Stock Manager**: Inventory management, stock entries, stock updates

#### **Mobile App (React Native)**
- **Sales Manager**: Order creation, client management, order placement
- **Production Head**: Order assignment, team management, production planning
- **Production Incharge**: Production tasks, batch management, task completion
- **Dispatch Manager**: Dispatch management, weight entry, order completion

## 🔄 **Order Workflow**

### **1. Order Creation (Sales Manager - Mobile)**
1. **Client Selection**: Select existing client or create new one
2. **Product Selection**: Choose product category and specifications
3. **Product Configuration**: Enter dimensions (mm/ft/inches), rate, GST options
4. **Order Review**: Review order details and generate PDF
5. **Order Submission**: Submit order for approval (status: `pending_approval`)

### **2. Order Approval (Super Admin - Web)**
1. **Review Order**: Review order details and PDF
2. **Approve/Reject**: Approve or reject the order
3. **Status Update**: Order status changes to 'approved' or 'cancelled'

### **3. Production Assignment (Production Head - Mobile)**
1. **View All Orders**: See all orders with filtering options (All, Pending, Approved, Assigned)
2. **Order Review**: Click on any order to view complete details:
   - Client information and contact details
   - Individual product specifications and dimensions
   - Order summary with totals and quantities
3. **Order Approval**: For pending orders:
   - Approve order (status: `approved`)
   - Reject order with reason (status: `cancelled`)
4. **Team Assignment**: For approved orders:
   - Select Production Incharge from team list
   - Select Dispatch Manager from team list
   - Add assignment notes and instructions
   - Assign order (status: `assigned`)
5. **Order Monitoring**: Track assigned orders through production pipeline

### **4. Production Execution (Production Incharge - Mobile)**
1. **View Orders**: See assigned orders and available orders to pick
2. **Pick Products**: Select individual products from orders to work on
3. **Select Batch**: Choose appropriate batch for each product with available weight
4. **Start Work**: Begin production task (status: `in_progress`)
5. **Complete Work**: Mark individual product tasks as completed
6. **Order Completion**: When all products are done, order status changes to 'ready_for_dispatch'

### **5. Dispatch Management (Dispatch Manager - Mobile)**
1. **View Ready Orders**: See orders ready for dispatch
2. **Enter Actual Weights**: Enter actual dispatched weights
3. **Complete Dispatch**: Mark order as dispatched
4. **Status Update**: Order status changes to 'dispatched'

## 📱 **Mobile App Features**

### **Sales Manager Mobile App**
- **Order Creation**: Multi-step order creation process
- **Client Management**: Create, update, and manage clients
- **Product Catalog**: Browse available products and stocks
- **Order History**: View all orders created by the user
- **PDF Generation**: Generate order PDFs for records
- **Real-time Updates**: Live updates on order status

### **Production Head Mobile App**
- **Order Management**: View all orders with filtering (All, Pending, Approved, Assigned)
- **Order Review**: View complete order details including:
  - Client information and contact details
  - Individual product specifications and dimensions
  - Order summary with totals and quantities
- **Order Approval**: Approve or reject orders with reason tracking
- **Team Assignment**: Assign orders to specific team members:
  - Select Production Incharge for execution
  - Select Dispatch Manager for delivery
  - Add assignment notes and special instructions
- **Order Monitoring**: Track order progress through production pipeline
- **Team Management**: View and manage production incharge and dispatch managers

### **Production Incharge Mobile App**
- **Order Management**: View assigned orders and available orders to pick
- **Product Picking**: Select individual products from orders to work on
- **Batch Selection**: Choose appropriate batches with available weight for each product
- **Task Management**: Track picked products and their work status
- **Work Execution**: Start and complete individual product tasks
- **Progress Tracking**: Monitor work progress and completion status
- **Weight Management**: Handle weight allocation from selected batches

### **Dispatch Manager Mobile App**
- **Dispatch Queue**: View orders ready for dispatch
- **Weight Entry**: Enter actual dispatched weights
- **Order Completion**: Mark orders as dispatched
- **Delivery Tracking**: Track delivery status
- **Weight Reconciliation**: Handle weight differences

## 📊 **Data Flow**

### **Unit Conversion**
- **Frontend Input**: Users can enter dimensions in mm, feet, or feet+inches
- **Database Storage**: All dimensions stored in mm for consistency
- **Automatic Conversion**: ft/inches automatically converted to mm before saving
- **Display Flexibility**: Dimensions can be displayed in user's preferred unit

### **Hold Weight System**
- **Total Weight**: Complete inventory weight
- **Available Weight**: Weight available for new orders
- **Hold Weight**: Weight reserved for placed orders
- **Order Placement**: Reserves weight from available to hold
- **Order Dispatch**: Deducts actual weight from total, releases hold weight

## 🗄️ **Database Schema**

### **Orders Collection**
```typescript
interface Order {
  id: string;
  orderId: string;
  clientDetails: ClientDetails;
  products: ProductDetails[];
  status: 'pending_approval' | 'approved' | 'assigned' | 'in_production' | 'ready_for_dispatch' | 'dispatched' | 'cancelled';
  // Dimensions stored in mm
  thickness: number;
  width: number;
  length: number;
  // Original input for display
  thicknessInput: string;
  thicknessUnit: 'mm' | 'ft';
  widthInput: string;
  widthUnit: 'mm' | 'ft';
  widthFeet?: string;
  widthInches?: string;
  lengthInput: string;
  lengthUnit: 'mm' | 'ft';
  lengthFeet?: string;
  lengthInches?: string;
  // Approval workflow
  approvalWorkflow: {
    currentStatus: string;
    submittedAt: any;
    submittedBy: string;
    approvalHistory: ApprovalHistory[];
  };
  // Production assignment
  productionAssignment: {
    assignedTo: string | null;
    assignedAt: any | null;
    assignedBy: string | null;
    productionIncharge: string | null;
    dispatchManager: string | null;
  };
}
```

### **Stocks Collection**
```typescript
interface Stock {
  id: string;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  totalWeight: number;    // Total weight in inventory
  availableWeight: number; // Available for new orders
  holdWeight: number;     // Reserved for placed orders
  pricePerKg: number;
  entriesCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 🔌 **API Endpoints**

### **Mobile App APIs**
```typescript
// Sales Manager
POST /api/orders              // Create new order
GET /api/orders/sales-manager // Get orders for sales manager
POST /api/clients             // Create new client
GET /api/clients              // Get clients list
GET /api/stocks               // Get available stocks for order creation

// Production Head
GET /api/orders/production-head // Get orders for production head
POST /api/orders/assign         // Assign order to production team
POST /api/orders/approve        // Approve order
POST /api/orders/reject         // Reject order

// Production Incharge
GET /api/orders/production-incharge // Get assigned orders
POST /api/production/start          // Start production task
POST /api/production/complete       // Complete production task
GET /api/stocks/batches             // Get available batches for production

// Dispatch Manager
GET /api/orders/dispatch-manager // Get orders ready for dispatch
POST /api/orders/dispatch        // Dispatch order with actual weights
POST /api/orders/complete        // Mark order as completed

// Common
GET /api/orders/:id              // Get specific order details
PUT /api/orders/:id/status       // Update order status
GET /api/orders/status/:status   // Get orders by status
```

### **Web Portal APIs**
```typescript
// Super Admin
GET /api/orders/pending-approval // Get orders pending approval
POST /api/orders/approve         // Approve order
POST /api/orders/reject          // Reject order
GET /api/users                   // Get users list
POST /api/users                  // Create new user

// Stock Manager
GET /api/stocks                  // Get stocks list
POST /api/stocks                 // Create new stock
PUT /api/stocks/:id              // Update stock
DELETE /api/stocks/:id           // Delete stock
GET /api/stocks/entries/:id      // Get stock entries
```

## 📋 **Order Status Flow**

### **Status Transitions**
```
pending_approval → approved → assigned → in_production → ready_for_dispatch → dispatched
                ↓           ↓         ↓               ↓
              cancelled   cancelled cancelled       cancelled
```

### **Status Descriptions**
- **pending_approval**: Order submitted and waiting for approval
- **approved**: Order approved and ready for assignment
- **assigned**: Order assigned to production team
- **in_production**: Order is being processed in production
- **ready_for_dispatch**: Order ready for dispatch
- **dispatched**: Order has been dispatched
- **cancelled**: Order has been cancelled

### **Role Permissions**
- **Super Admin**: Can approve/reject orders, manage users
- **Production Head**: Can assign orders, approve/reject orders
- **Production Incharge**: Can start/complete production tasks
- **Dispatch Manager**: Can dispatch orders, enter actual weights
- **Sales Manager**: Can create orders, manage clients
- **Stock Manager**: Can manage inventory, stock entries

## 🎯 **Key Features**

### **Order Management**
- Multi-step order creation process
- Real-time stock availability checking
- Cart-aware stock validation
- PDF generation for orders
- Order approval workflow

### **Stock Management**
- Hold weight system for inventory
- Real-time stock updates
- Batch management
- Stock availability checking
- Weight reservation system

### **User Management**
- Role-based access control
- Mobile and web platform separation
- User authentication and authorization
- Permission-based feature access

### **Unit Conversion**
- Frontend input flexibility (mm/ft/inches)
- Database storage consistency (mm)
- Automatic unit conversion
- Display flexibility

## 📱 **Mobile App Features**

### **Sales Manager**
- Order creation and management
- Client management
- Product catalog access
- Order history
- PDF generation

### **Production Head**
- Order assignment
- Team management
- Production planning
- Order approval workflow

### **Production Incharge**
- Production task management
- Batch selection and tracking
- Progress monitoring
- Task completion

### **Dispatch Manager**
- Dispatch management
- Actual weight entry
- Order completion
- Delivery tracking

## 🌐 **Web Portal Features**

### **Super Admin**
- Order approval and rejection
- User management
- System administration
- Order monitoring
- System settings

### **Stock Manager**
- Inventory management
- Stock entries and updates
- Batch management
- Stock reports
- Stock availability monitoring

## 🔒 **Security & Access Control**

### **Authentication**
- Firebase Authentication
- Role-based access control
- Session management
- User permissions

### **Data Security**
- Firestore security rules
- Data validation
- Input sanitization
- Error handling

### **Platform Security**
- Mobile app security
- Web portal security
- API endpoint protection
- Data encryption

---

## 📋 **Summary**

The VSS Order Management System is designed with a clear separation between web and mobile platforms:

- **Web Portal**: Super Admin and Stock Manager for system administration and inventory management
- **Mobile App**: Sales Manager, Production Head, Production Incharge, and Dispatch Manager for operational tasks

The system features a comprehensive order workflow from creation to dispatch, with proper unit conversion, hold weight management, and role-based access control. All dimensions are stored in mm for consistency while allowing flexible input options for users.
