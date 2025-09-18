import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { StockService } from '../lib/stockService';

interface Order {
  id: string;
  orderId: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    phone: string;
    city: string;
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
    width: string;
    length: string;
    totalWeight: number;
    rate: string;
    includeGST: boolean;
    totalAmount: number;
    totalAmountWithGST: number;
  }>;
  status: 'new' | 'processing' | 'dispatched' | 'cancelled';
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  createdAt: any;
  stockReservations?: Array<{
    stockId: string;
    reservedWeight: number;
    productKey: string;
  }>;
}

interface DispatchManagementProps {
  onClose: () => void;
}

export function DispatchManagement({ onClose }: DispatchManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [actualWeights, setActualWeights] = useState<Record<string, number>>({});
  const [dispatching, setDispatching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!db) return;

    // Listen to orders with status 'processing' or 'new'
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['new', 'processing'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      
      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleOrderSelect = (order: Order) => {
    setSelectedOrder(order);
    // Initialize actual weights with ordered weights
    const weights: Record<string, number> = {};
    order.products.forEach((product, index) => {
      weights[`${order.id}-${index}`] = product.totalWeight;
    });
    setActualWeights(weights);
  };

  const handleWeightChange = (orderId: string, productIndex: number, weight: number) => {
    const key = `${orderId}-${productIndex}`;
    setActualWeights(prev => ({
      ...prev,
      [key]: weight
    }));
  };

  const handleDispatch = async () => {
    if (!selectedOrder) return;

    setDispatching(true);
    setError(null);
    setSuccess(null);

    try {
      // Update order status to processing if it's new
      if (selectedOrder.status === 'new') {
        await updateDoc(doc(db, 'orders', selectedOrder.id), {
          status: 'processing',
          updatedAt: new Date()
        });
      }

      // Dispatch each product
      const dispatchPromises = selectedOrder.products.map(async (product, index) => {
        const key = `${selectedOrder.id}-${index}`;
        const actualWeight = actualWeights[key] || product.totalWeight;
        
        // Find the corresponding stock reservation
        const reservation = selectedOrder.stockReservations?.[index];
        if (reservation) {
          // Dispatch the order with actual weight
          await StockService.dispatchOrder(
            reservation.stockId,
            product.totalWeight, // ordered weight
            actualWeight // actual weight
          );
        }
      });

      await Promise.all(dispatchPromises);

      // Update order status to dispatched
      await updateDoc(doc(db, 'orders', selectedOrder.id), {
        status: 'dispatched',
        dispatchedAt: new Date(),
        actualWeights: selectedOrder.products.map((product, index) => {
          const key = `${selectedOrder.id}-${index}`;
          return actualWeights[key] || product.totalWeight;
        }),
        updatedAt: new Date()
      });

      setSuccess('Order dispatched successfully!');
      setSelectedOrder(null);
      setActualWeights({});

    } catch (err: any) {
      setError(err.message || 'Failed to dispatch order');
    } finally {
      setDispatching(false);
    }
  };

  const handleCancel = async (order: Order) => {
    try {
      // Release hold weight back to available
      if (order.stockReservations) {
        const releasePromises = order.stockReservations.map(reservation =>
          StockService.releaseHoldWeight(reservation.stockId, reservation.reservedWeight)
        );
        await Promise.all(releasePromises);
      }

      // Update order status to cancelled
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'cancelled',
        cancelledAt: new Date(),
        updatedAt: new Date()
      });

      setSuccess('Order cancelled and stock released!');
    } catch (err: any) {
      setError(err.message || 'Failed to cancel order');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      case 'processing':
        return <Package className="w-5 h-5 text-orange-500" />;
      case 'dispatched':
        return <Truck className="w-5 h-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-orange-100 text-orange-800';
      case 'dispatched':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 flex items-center gap-3">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          <span>Loading orders...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">Dispatch Management</h2>
                <p className="text-blue-100">Manage order dispatch and actual weights</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {success}
            </div>
          )}

          {!selectedOrder ? (
            /* Orders List */
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Pending Orders ({orders.length})
              </h3>
              
              {orders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No pending orders</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => handleOrderSelect(order)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(order.status)}
                          <div>
                            <h4 className="font-semibold text-gray-800">
                              Order #{order.orderId}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {order.clientDetails.clientName} - {order.clientDetails.firmName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                            {order.status.toUpperCase()}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancel(order);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancel Order"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Total Weight:</span>
                          <p className="font-medium">{order.totalWeight.toFixed(2)} kg</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Products:</span>
                          <p className="font-medium">{order.products.length}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Amount:</span>
                          <p className="font-medium">₹{order.totalAmountWithGST.toFixed(2)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Created:</span>
                          <p className="font-medium">
                            {order.createdAt?.toDate?.()?.toLocaleDateString() || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Order Dispatch Form */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Dispatch Order #{selectedOrder.orderId}
                  </h3>
                  <p className="text-gray-600">
                    {selectedOrder.clientDetails.clientName} - {selectedOrder.clientDetails.firmName}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  ← Back to Orders
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-3">Products to Dispatch</h4>
                <div className="space-y-4">
                  {selectedOrder.products.map((product, index) => {
                    const key = `${selectedOrder.id}-${index}`;
                    const actualWeight = actualWeights[key] || product.totalWeight;
                    
                    return (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <h5 className="font-medium text-gray-800">
                              {product.category} - {product.company}
                            </h5>
                            <p className="text-sm text-gray-600">
                              {product.grade} | {product.color} | {product.coating}
                            </p>
                            <p className="text-sm text-gray-600">
                              {product.thickness}mm × {product.width}mm × {product.length}mm
                            </p>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Ordered Weight
                            </label>
                            <p className="text-lg font-semibold text-blue-600">
                              {product.totalWeight.toFixed(2)} kg
                            </p>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Actual Weight (kg)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={actualWeight}
                              onChange={(e) => handleWeightChange(selectedOrder.id, index, parseFloat(e.target.value) || 0)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Enter actual weight"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Difference: {(actualWeight - product.totalWeight).toFixed(2)} kg
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-4">
                <div>
                  <h4 className="font-medium text-blue-800">Dispatch Summary</h4>
                  <p className="text-sm text-blue-600">
                    Total Ordered: {selectedOrder.totalWeight.toFixed(2)} kg | 
                    Total Actual: {Object.values(actualWeights).reduce((sum, weight) => sum + weight, 0).toFixed(2)} kg
                  </p>
                </div>
                <button
                  onClick={handleDispatch}
                  disabled={dispatching}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {dispatching ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Dispatching...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Dispatch Order
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
