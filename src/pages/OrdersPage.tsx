import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Clock, CheckCircle, XCircle, AlertTriangle, PlusCircle, Eye, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Order {
  id: string;
  orderId: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    email: string;
    phone: string;
    address?: string;
    city?: string;
    deliveryDate?: string;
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
    totalWeight: number;
    totalAmount: number;
  }>;
  status: string;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  createdAt: any;
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    console.log('Loading orders...');
    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        console.log('Orders snapshot received:', snapshot.docs.length, 'orders');
        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Order[];
        setOrders(ordersData);
        setLoading(false);
        setError(null);
      },
      (error) => {
        console.error('Error loading orders:', error);
        setError('Failed to load orders: ' + error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1A263B]">Orders</h1>
          <p className="text-[#7A8899]">View and manage customer orders</p>
        </div>
        <Link 
          to="/orders/new"
          className="bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <PlusCircle size={18} />
          <span>Create Order</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Clock size={28} className="text-[#7A8899]" />
          </div>
          <h3 className="text-lg font-semibold text-[#1A263B] mb-2">
            No orders found
          </h3>
          <p className="text-[#7A8899] max-w-md mx-auto">
            When you create orders, they will appear here. Create your first
            order to get started.
          </p>
          <Link 
            to="/orders/new"
            className="mt-6 bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2 mx-auto w-fit"
          >
            <PlusCircle size={18} />
            <span>Create New Order</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="border-b border-gray-100 px-4 py-3 flex justify-between items-center">
                <div className="font-medium text-[#1A263B]">
                  Order #{order.orderId}
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <div className="text-[#7A8899]">Client:</div>
                  <div className="text-[#1A263B] font-medium">
                    {order.clientDetails.clientName}
                  </div>
                  <div className="text-[#7A8899]">Firm:</div>
                  <div className="text-[#1A263B]">{order.clientDetails.firmName}</div>
                  <div className="text-[#7A8899]">City:</div>
                  <div className="text-[#1A263B]">{order.clientDetails.city || 'N/A'}</div>
                  <div className="text-[#7A8899]">Delivery:</div>
                  <div className="text-[#1A263B]">
                    {order.clientDetails.deliveryDate ? 
                      new Date(order.clientDetails.deliveryDate).toLocaleDateString() : 
                      'N/A'
                    }
                  </div>
                  <div className="text-[#7A8899]">Products:</div>
                  <div className="text-[#1A263B] font-medium">
                    {order.products.length} item(s)
                  </div>
                  <div className="text-[#7A8899]">Total Weight:</div>
                  <div className="text-[#1A263B] font-medium">
                    {order.totalWeight.toFixed(2)} kg
                  </div>
                  <div className="text-[#7A8899]">Total:</div>
                  <div className="text-[#1A263B] font-medium">
                    ₹{order.totalAmountWithGST.toLocaleString()}
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500 mb-2">
                    Created: {order.createdAt ? 
                      new Date(order.createdAt.seconds * 1000).toLocaleString() : 
                      'Unknown'
                    }
                  </div>
                  <div className="flex justify-between">
                    <button
                      className="text-[#1A263B] hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
                      onClick={() => { setSelectedOrder(order); setIsDetailsOpen(true); }}
                    >
                      <Eye size={14} />
                      View Details
                    </button>
                    <button className="text-[#3BAF7A] hover:bg-green-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1">
                      <Package size={14} />
                      Track Order
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {isDetailsOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsDetailsOpen(false)}></div>
          <div role="dialog" aria-modal="true" className="relative bg-white w-full max-w-3xl rounded-xl shadow-elevated border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-100 px-5 py-3 flex items-center justify-between">
              <div className="font-semibold text-[#1A263B]">Order Details - #{selectedOrder.orderId}</div>
              <button className="text-gray-500 hover:text-gray-700" onClick={() => setIsDetailsOpen(false)}>✕</button>
            </div>
            <div className="p-5 space-y-6 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="text-sm text-[#7A8899] mb-2">Client Information</div>
                  <div className="space-y-1 text-sm">
                    <div><span className="text-[#7A8899]">Client:</span> <span className="text-[#1A263B] font-medium">{selectedOrder.clientDetails.clientName}</span></div>
                    <div><span className="text-[#7A8899]">Firm:</span> <span className="text-[#1A263B]">{selectedOrder.clientDetails.firmName}</span></div>
                    <div><span className="text-[#7A8899]">Phone:</span> <span className="text-[#1A263B]">{selectedOrder.clientDetails.phone}</span></div>
                    {selectedOrder.clientDetails.email && (
                      <div><span className="text-[#7A8899]">Email:</span> <span className="text-[#1A263B]">{selectedOrder.clientDetails.email}</span></div>
                    )}
                    {selectedOrder.clientDetails.address && (
                      <div><span className="text-[#7A8899]">Address:</span> <span className="text-[#1A263B]">{selectedOrder.clientDetails.address}</span></div>
                    )}
                    {selectedOrder.clientDetails.city && (
                      <div><span className="text-[#7A8899]">City:</span> <span className="text-[#1A263B]">{selectedOrder.clientDetails.city}</span></div>
                    )}
                    {selectedOrder.clientDetails.deliveryDate && (
                      <div><span className="text-[#7A8899]">Delivery:</span> <span className="text-[#1A263B]">{new Date(selectedOrder.clientDetails.deliveryDate).toLocaleDateString()}</span></div>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="text-sm text-[#7A8899] mb-2">Order Summary</div>
                  <div className="space-y-1 text-sm">
                    <div><span className="text-[#7A8899]">Status:</span> <span className="text-[#1A263B] font-medium">{selectedOrder.status}</span></div>
                    <div><span className="text-[#7A8899]">Products:</span> <span className="text-[#1A263B] font-medium">{selectedOrder.products.length}</span></div>
                    <div><span className="text-[#7A8899]">Total Weight:</span> <span className="text-[#1A263B] font-medium">{selectedOrder.totalWeight.toFixed(2)} kg</span></div>
                    <div><span className="text-[#7A8899]">Subtotal:</span> <span className="text-[#1A263B] font-medium">₹{selectedOrder.totalAmount.toLocaleString()}</span></div>
                    <div><span className="text-[#7A8899]">Total (GST):</span> <span className="text-[#1A263B] font-medium">₹{selectedOrder.totalAmountWithGST.toLocaleString()}</span></div>
                    <div className="text-xs text-gray-500">Created: {selectedOrder.createdAt ? new Date(selectedOrder.createdAt.seconds * 1000).toLocaleString() : 'Unknown'}</div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-4 py-3 border-b border-gray-100 text-sm font-medium text-[#1A263B]">Products</div>
                <div className="divide-y divide-gray-100">
                  {selectedOrder.products.map((p, idx) => (
                    <div key={idx} className="px-4 py-3 text-sm">
                      <div className="flex justify-between items-center">
                        <div className="font-medium text-[#1A263B]">{p.category} • {p.company} • {p.grade}</div>
                        <div className="text-[#1A263B]">₹{(p.totalAmount || 0).toLocaleString()}</div>
                      </div>
                      <div className="text-[#7A8899] mt-1">Color: {p.color} | Coating: {p.coating} | Temper: {p.temper}</div>
                      <div className="text-[#7A8899]">Thickness: {p.thickness} • Weight: {p.totalWeight?.toFixed(2)} kg</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50" onClick={() => setIsDetailsOpen(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const getStatusStyles = () => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return {
          bg: 'bg-green-50',
          text: 'text-green-700',
          border: 'border-green-100',
          icon: <CheckCircle size={14} className="text-green-500" />
        };
      case 'pending':
        return {
          bg: 'bg-amber-50',
          text: 'text-amber-700',
          border: 'border-amber-100',
          icon: <Clock size={14} className="text-amber-500" />
        };
      case 'cancelled':
        return {
          bg: 'bg-red-50',
          text: 'text-red-700',
          border: 'border-red-100',
          icon: <XCircle size={14} className="text-red-500" />
        };
      case 'processing':
        return {
          bg: 'bg-blue-50',
          text: 'text-blue-700',
          border: 'border-blue-100',
          icon: <AlertTriangle size={14} className="text-blue-500" />
        };
      case 'new':
        return {
          bg: 'bg-purple-50',
          text: 'text-purple-700',
          border: 'border-purple-100',
          icon: <Clock size={14} className="text-purple-500" />
        };
      default:
        return {
          bg: 'bg-gray-50',
          text: 'text-gray-700',
          border: 'border-gray-100',
          icon: null
        };
    }
  };
  
  const styles = getStatusStyles();
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles.bg} ${styles.text} border ${styles.border}`}>
      {styles.icon}
      {status}
    </div>
  );
}
