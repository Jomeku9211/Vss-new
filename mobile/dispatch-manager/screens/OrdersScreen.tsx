import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  FlatList,
} from 'react-native';
import { ApiService } from '../../shared/services/ApiService';
import { Order } from '../../shared/types';

interface OrdersScreenProps {
  onNavigateToOrderDetails: (order: Order) => void;
  onNavigateBack: () => void;
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  onNavigateToOrderDetails,
  onNavigateBack,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'assigned' | 'available' | 'ready_for_dispatch'>('all');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, filter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const [assignedResponse, availableResponse, readyResponse] = await Promise.all([
        ApiService.getAssignedOrdersForDispatch(),
        ApiService.getAvailableOrdersForDispatch(),
        ApiService.getReadyForDispatchOrders(),
      ]);

      const allOrders = [
        ...(assignedResponse.data || []).map((order: Order) => ({ ...order, orderType: 'assigned' })),
        ...(availableResponse.data || []).map((order: Order) => ({ ...order, orderType: 'available' })),
        ...(readyResponse.data || []).map((order: Order) => ({ ...order, orderType: 'ready_for_dispatch' })),
      ];

      setOrders(allOrders);
    } catch (error) {
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const filterOrders = () => {
    let filtered = orders;
    
    switch (filter) {
      case 'assigned':
        filtered = orders.filter(order => order.orderType === 'assigned');
        break;
      case 'available':
        filtered = orders.filter(order => order.orderType === 'available');
        break;
      case 'ready_for_dispatch':
        filtered = orders.filter(order => order.orderType === 'ready_for_dispatch');
        break;
      default:
        filtered = orders;
    }
    
    setFilteredOrders(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'assigned':
        return '#3498db';
      case 'ready_for_dispatch':
        return '#e67e22';
      case 'dispatched':
        return '#2ecc71';
      case 'cancelled':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  const getStatusText = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  const renderOrderItem = ({ item }: { item: Order & { orderType: string } }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => onNavigateToOrderDetails(item)}
    >
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>{item.orderId}</Text>
        <View style={styles.orderTypeContainer}>
          <View
            style={[
              styles.orderTypeBadge,
              { backgroundColor: item.orderType === 'assigned' ? '#3498db' : 
                                item.orderType === 'available' ? '#27ae60' : '#e67e22' },
            ]}
          >
            <Text style={styles.orderTypeText}>
              {item.orderType.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.clientName}>
        {item.clientDetails.clientName}
      </Text>
      <Text style={styles.firmName}>
        {item.clientDetails.firmName}
      </Text>
      
      <View style={styles.orderDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Products:</Text>
          <Text style={styles.detailValue}>{item.products.length} items</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Weight:</Text>
          <Text style={styles.detailValue}>
            {item.totalWeight.toFixed(2)} kg
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>
            ₹{item.totalAmountWithGST.toFixed(2)}
          </Text>
        </View>
      </View>
      
      <Text style={styles.createdAt}>
        Created: {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dispatch Orders</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onNavigateBack}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterTabText, filter === 'all' && styles.filterTabTextActive]}>
              All Orders
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'assigned' && styles.filterTabActive]}
            onPress={() => setFilter('assigned')}
          >
            <Text style={[styles.filterTabText, filter === 'assigned' && styles.filterTabTextActive]}>
              Assigned to Me
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'available' && styles.filterTabActive]}
            onPress={() => setFilter('available')}
          >
            <Text style={[styles.filterTabText, filter === 'available' && styles.filterTabTextActive]}>
              Available to Pick
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'ready_for_dispatch' && styles.filterTabActive]}
            onPress={() => setFilter('ready_for_dispatch')}
          >
            <Text style={[styles.filterTabText, filter === 'ready_for_dispatch' && styles.filterTabTextActive]}>
              Ready for Dispatch
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {filter === 'assigned' ? 'No orders assigned to you' : 
               filter === 'available' ? 'No orders available to pick' :
               filter === 'ready_for_dispatch' ? 'No orders ready for dispatch' : 'No orders found'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  backButtonText: {
    fontSize: 16,
    color: '#e67e22',
    fontWeight: '500',
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
  },
  filterTabActive: {
    backgroundColor: '#e67e22',
  },
  filterTabText: {
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  orderTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  orderTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  orderTypeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  clientName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#34495e',
    marginBottom: 2,
  },
  firmName: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 12,
  },
  orderDetails: {
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#2c3e50',
  },
  createdAt: {
    fontSize: 10,
    color: '#95a5a6',
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
});
