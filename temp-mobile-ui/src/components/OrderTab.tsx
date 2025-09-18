import React, { useState, Component } from 'react';
import { ClipboardListIcon, SearchIcon, ChevronDownIcon, CheckCircleIcon, XCircleIcon, ClockIcon, DownloadIcon, Share2Icon } from 'lucide-react';
import { CartItem } from './MainApp';
interface OrderTabProps {
  orders: CartItem[];
  onStatusChange: (id: string, status: 'pending' | 'completed' | 'cancelled') => void;
}
export function OrderTab({
  orders,
  onStatusChange
}: OrderTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'cancelled'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.client.name.toLowerCase().includes(searchQuery.toLowerCase()) || order.category.toLowerCase().includes(searchQuery.toLowerCase()) || order.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const toggleOrderExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };
  const handleDownloadPdf = (order: CartItem) => {
    // In a real app, this would generate a PDF
    alert(`Downloading PDF for ${order.category} - ${order.company}`);
  };
  const handleShareWhatsapp = (order: CartItem) => {
    // Create a message for WhatsApp
    const message = `Order details for ${order.client.name}:\n` + `Product: ${order.category} - ${order.company}\n` + `Grade: ${order.grade}\n` + `Total: ₹${order.totalAmount.toFixed(2)}\n`;
    // Encode the message for a URL
    const encodedMessage = encodeURIComponent(message);
    // Open WhatsApp with the message
    window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockIcon size={16} className="text-[#FF8A3D]" />;
      case 'completed':
        return <CheckCircleIcon size={16} className="text-[#3BAF7A]" />;
      case 'cancelled':
        return <XCircleIcon size={16} className="text-red-500" />;
      default:
        return null;
    }
  };
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="text-[#FF8A3D]">Pending</span>;
      case 'completed':
        return <span className="text-[#3BAF7A]">Completed</span>;
      case 'cancelled':
        return <span className="text-red-500">Cancelled</span>;
      default:
        return null;
    }
  };
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);
  };
  return <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-[#1A263B] font-['Poppins']">
        Order History
      </h2>
      <div className="flex flex-col space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <SearchIcon size={18} className="text-[#7A8899]" />
          </div>
          <input type="text" placeholder="Search orders..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full py-3 pl-10 pr-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B] bg-white" />
        </div>
        <div className="flex space-x-2">
          <button onClick={() => setStatusFilter('all')} className={`px-4 py-2 text-sm font-medium rounded-lg ${statusFilter === 'all' ? 'bg-[#1A263B] text-white' : 'bg-[#F0F2F5] text-[#7A8899] hover:bg-[#E5E7EB]'}`}>
            All
          </button>
          <button onClick={() => setStatusFilter('pending')} className={`px-4 py-2 text-sm font-medium rounded-lg ${statusFilter === 'pending' ? 'bg-[#FF8A3D] text-white' : 'bg-[#F0F2F5] text-[#7A8899] hover:bg-[#E5E7EB]'}`}>
            Pending
          </button>
          <button onClick={() => setStatusFilter('completed')} className={`px-4 py-2 text-sm font-medium rounded-lg ${statusFilter === 'completed' ? 'bg-[#3BAF7A] text-white' : 'bg-[#F0F2F5] text-[#7A8899] hover:bg-[#E5E7EB]'}`}>
            Completed
          </button>
          <button onClick={() => setStatusFilter('cancelled')} className={`px-4 py-2 text-sm font-medium rounded-lg ${statusFilter === 'cancelled' ? 'bg-red-500 text-white' : 'bg-[#F0F2F5] text-[#7A8899] hover:bg-[#E5E7EB]'}`}>
            Cancelled
          </button>
        </div>
      </div>
      {filteredOrders.length === 0 ? <div className="flex flex-col items-center justify-center py-10 mt-4 bg-white rounded-lg shadow-sm">
          <ClipboardListIcon size={48} className="mb-4 text-[#7A8899]" />
          <h3 className="text-xl font-medium text-[#1A263B]">
            No orders found
          </h3>
          <p className="mt-2 text-[#7A8899]">
            {orders.length === 0 ? "You haven't placed any orders yet" : 'No orders match your search criteria'}
          </p>
        </div> : <div className="space-y-3">
          {filteredOrders.map(order => <div key={order.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#F9FAFB]" onClick={() => toggleOrderExpand(order.id)}>
                <div className="flex items-center space-x-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-medium text-[#1A263B]">
                      {order.client.name}
                    </h3>
                    <div className="flex items-center text-sm text-[#7A8899]">
                      <span className="mr-2">
                        {order.category} - {order.company}
                      </span>
                      <span>•</span>
                      <span className="ml-2">{formatDate(order.date)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="mr-3 font-medium">
                    ₹{order.totalAmount.toFixed(2)}
                  </span>
                  <ChevronDownIcon size={20} className={`text-[#7A8899] transition-transform ${expandedOrderId === order.id ? 'transform rotate-180' : ''}`} />
                </div>
              </div>
              {expandedOrderId === order.id && <div className="p-4 border-t border-[#E5E7EB] bg-[#F9FAFB]">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
                    <div className="text-[#7A8899]">Order Status:</div>
                    <div className="flex items-center">
                      {getStatusText(order.status)}
                    </div>
                    <div className="text-[#7A8899]">Grade:</div>
                    <div>{order.grade}</div>
                    <div className="text-[#7A8899]">Color:</div>
                    <div>{order.color}</div>
                    <div className="text-[#7A8899]">Coating:</div>
                    <div>{order.coating}</div>
                    <div className="text-[#7A8899]">Temper:</div>
                    <div>{order.temper}</div>
                    <div className="text-[#7A8899]">Guard Film:</div>
                    <div>{order.guardFilm}</div>
                    <div className="text-[#7A8899]">Total Weight:</div>
                    <div>{order.totalWeight} kg</div>
                    <div className="text-[#7A8899]">Rate Type:</div>
                    <div>
                      {order.isRateWithGST ? 'With GST' : 'Without GST'}
                    </div>
                    <div className="text-[#7A8899] font-medium">
                      Total Amount:
                    </div>
                    <div className="font-bold">
                      ₹{order.totalAmount.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {order.status === 'pending' && <>
                        <button onClick={() => onStatusChange(order.id, 'completed')} className="px-3 py-2 text-sm font-medium text-white bg-[#3BAF7A] rounded-lg hover:bg-opacity-90">
                          Mark as Completed
                        </button>
                        <button onClick={() => onStatusChange(order.id, 'cancelled')} className="px-3 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-opacity-90">
                          Cancel Order
                        </button>
                      </>}
                    <button onClick={() => handleDownloadPdf(order)} className="flex items-center px-3 py-2 text-sm font-medium text-[#1A263B] bg-[#F0F2F5] rounded-lg hover:bg-[#E5E7EB]">
                      <DownloadIcon size={14} className="mr-1" />
                      Download PDF
                    </button>
                    <button onClick={() => handleShareWhatsapp(order)} className="flex items-center px-3 py-2 text-sm font-medium text-white bg-[#25D366] rounded-lg hover:bg-opacity-90">
                      <Share2Icon size={14} className="mr-1" />
                      Share via WhatsApp
                    </button>
                  </div>
                </div>}
            </div>)}
        </div>}
    </div>;
}