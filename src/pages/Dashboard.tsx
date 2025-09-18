import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { db, isFirebaseReady } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';

interface DashboardStats {
  totalStocks: number;
  totalOrders: number;
  totalClients: number;
  totalUsers: number;
  totalWeight: number;
  totalRevenue: number;
  ordersThisMonth: number;
  revenueThisMonth: number;
  lowStockItems: number;
  pendingOrders: number;
}

interface Order {
  id: string;
  orderId: string;
  status: string;
  totalWeight: number;
  totalAmount: number;
  createdAt: any;
  clientDetails: {
    clientName: string;
    city: string;
  };
}

interface Stock {
  id: string;
  product: string;
  company: string;
  weight: number;
  status: string;
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStocks: 0,
    totalOrders: 0,
    totalClients: 0,
    totalUsers: 0,
    totalWeight: 0,
    totalRevenue: 0,
    ordersThisMonth: 0,
    revenueThisMonth: 0,
    lowStockItems: 0,
    pendingOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockItems, setLowStockItems] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30'); // days
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!isFirebaseReady || !db) return;

    const loadDashboardData = async () => {
      try {
        setLoading(true);

        // Load stocks
        const stocksQuery = query(collection(db, 'stocks'), orderBy('createdAt', 'desc'));
        const stocksUnsubscribe = onSnapshot(stocksQuery, (snapshot) => {
          const stocks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Stock[];
          const totalWeight = stocks.reduce((sum, stock) => sum + (stock.weight || 0), 0);
          const lowStock = stocks.filter(stock => (stock.weight || 0) < 100).length; // Less than 100kg considered low stock
          
          setStats(prev => ({
            ...prev,
            totalStocks: stocks.length,
            totalWeight,
            lowStockItems: lowStock
          }));
          setLowStockItems(stocks.filter(stock => (stock.weight || 0) < 100));
        });

        // Load orders
        const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        const ordersUnsubscribe = onSnapshot(ordersQuery, (snapshot) => {
          const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
          const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
          const pendingOrders = orders.filter(order => order.status === 'new' || order.status === 'pending').length;
          
          // Calculate this month's data
          const now = new Date();
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const ordersThisMonth = orders.filter(order => {
            const orderDate = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
            return orderDate >= startOfMonth;
          });
          const revenueThisMonth = ordersThisMonth.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
          
          setStats(prev => ({
            ...prev,
            totalOrders: orders.length,
            totalRevenue,
            ordersThisMonth: ordersThisMonth.length,
            revenueThisMonth,
            pendingOrders
          }));
          setRecentOrders(orders.slice(0, 5));
        });

        // Load clients
        const clientsQuery = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
        const clientsUnsubscribe = onSnapshot(clientsQuery, (snapshot) => {
          setStats(prev => ({
            ...prev,
            totalClients: snapshot.size
          }));
        });

        // Load users
        const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
          setStats(prev => ({
            ...prev,
            totalUsers: snapshot.size
          }));
        });

        return () => {
          stocksUnsubscribe();
          ordersUnsubscribe();
          clientsUnsubscribe();
          usersUnsubscribe();
        };
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = loadDashboardData();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatWeight = (weight: number) => {
    if (weight >= 1000) {
      return `${(weight / 1000).toFixed(1)}T`;
    }
    return `${weight.toFixed(0)}kg`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Loading dashboard...</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 font-inter">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your steel trading business</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Stocks</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStocks}</p>
                <p className="text-sm text-gray-500">{formatWeight(stats.totalWeight)} total weight</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                <p className="text-sm text-gray-500">{stats.ordersThisMonth} this month</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-sm text-gray-500">{formatCurrency(stats.revenueThisMonth)} this month</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Clients</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalClients}</p>
                <p className="text-sm text-gray-500">{stats.totalUsers} users</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-500" />
              Low Stock Alert
            </h3>
            {lowStockItems.length > 0 ? (
              <div className="space-y-2">
                {lowStockItems.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-2 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm text-gray-800">{item.product} - {item.company}</p>
                      <p className="text-xs text-gray-600">{item.grade || 'N/A'}</p>
                    </div>
                    <span className="text-sm font-medium text-red-600">{formatWeight(item.weight)}</span>
                  </div>
                ))}
                {lowStockItems.length > 3 && (
                  <p className="text-sm text-gray-500 text-center">
                    +{lowStockItems.length - 3} more items with low stock
                  </p>
                )}
              </div>
            ) : (
              <p className="text-gray-500">All items are well stocked</p>
            )}
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              Pending Orders
            </h3>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats.pendingOrders}</p>
              <p className="text-sm text-gray-500">Orders awaiting processing</p>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="new">New</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Order ID</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Client</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Weight</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Amount</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Status</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders
                  .filter(order => statusFilter === 'all' || order.status === statusFilter)
                  .map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 text-sm font-medium text-gray-900">{order.orderId}</td>
                      <td className="py-3 text-sm text-gray-600">
                        <div>
                          <p className="font-medium">{order.clientDetails.clientName}</p>
                          <p className="text-xs text-gray-500">{order.clientDetails.city}</p>
                        </div>
                      </td>
                      <td className="py-3 text-sm text-gray-600">{formatWeight(order.totalWeight)}</td>
                      <td className="py-3 text-sm text-gray-600">{formatCurrency(order.totalAmount)}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {order.createdAt?.toDate ? 
                          order.createdAt.toDate().toLocaleDateString() : 
                          new Date(order.createdAt).toLocaleDateString()
                        }
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
