import React from 'react';
import { Clock, CheckCircle, XCircle, AlertTriangle, PlusCircle } from 'lucide-react';
import { mockOrdersData } from '../utils/mockOrdersData';
export function OrdersPage() {
  return <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1A263B]">Orders</h1>
          <p className="text-[#7A8899]">View and manage customer orders</p>
        </div>
        <button className="bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2">
          <PlusCircle size={18} />
          <span>Create Order</span>
        </button>
      </div>
      {mockOrdersData.length === 0 ? <div className="bg-white rounded-lg border border-gray-200 p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Clock size={28} className="text-[#7A8899]" />
          </div>
          <h3 className="text-lg font-semibold text-[#1A263B] mb-2">
            No orders found :)
          </h3>
          <p className="text-[#7A8899] max-w-md mx-auto">
            When you create orders, they will appear here. Create your first
            order to get started.
          </p>
          <button className="mt-6 bg-[#3BAF7A] hover:bg-[#2F9466] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2 mx-auto">
            <PlusCircle size={18} />
            <span>Create New Order</span>
          </button>
        </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockOrdersData.map(order => <div key={order.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="border-b border-gray-100 px-4 py-3 flex justify-between items-center">
                <div className="font-medium text-[#1A263B]">
                  Order #{order.id}
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <div className="text-[#7A8899]">Client:</div>
                  <div className="text-[#1A263B] font-medium">
                    {order.clientName}
                  </div>
                  <div className="text-[#7A8899]">Firm:</div>
                  <div className="text-[#1A263B]">{order.firm}</div>
                  <div className="text-[#7A8899]">City:</div>
                  <div className="text-[#1A263B]">{order.city}</div>
                  <div className="text-[#7A8899]">Delivery:</div>
                  <div className="text-[#1A263B]">{order.deliveryDate}</div>
                  <div className="text-[#7A8899]">Total:</div>
                  <div className="text-[#1A263B] font-medium">
                    ₹{order.totalAmount.toLocaleString()}
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between">
                  <button className="text-[#1A263B] hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors">
                    View Details
                  </button>
                  <button className="text-[#3BAF7A] hover:bg-green-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors">
                    Track Order
                  </button>
                </div>
              </div>
            </div>)}
        </div>}
    </div>;
}
function OrderStatusBadge({
  status
}: {
  status: string;
}) {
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
  return <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles.bg} ${styles.text} border ${styles.border}`}>
      {styles.icon}
      {status}
    </div>;
}