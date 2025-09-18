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

interface DashboardScreenProps {
  onNavigateToOrders: () => void;
  onNavigateToTasks: () => void;
  onNavigateToOrderDetails: (order: Order) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigateToOrders,
  onNavigateToTasks,
  onNavigateToOrderDetails,
}) => {
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignedResponse, availableResponse, tasksResponse] = await Promise.all([
        ApiService.getAssignedOrders(),
        ApiService.getAvailableOrders(),
        ApiService.getMyTasks(),
      ]);

      if (assignedResponse.success && assignedResponse.data) {
        setAssignedOrders(assignedResponse.data);
      }

      if (availableResponse.success && availableResponse.data) {
        setAvailableOrders(availableResponse.data);
      }

      if (tasksResponse.success && tasksResponse.data) {
        setMyTasks(tasksResponse.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'assigned':
        return '#3498db';
      case 'in_production':
        return '#9b59b6';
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

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => onNavigateToOrderDetails(item)}
    >
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>{item.orderId}</Text>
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
    </TouchableOpacity>
  );

  const renderTaskItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.taskCard}
      onPress={() => onNavigateToOrderDetails(item.order)}
    >
      <View style={styles.taskHeader}>
        <Text style={styles.taskProduct}>
          {item.product.category} - {item.product.company}
        </Text>
        <View
          style={[
            styles.taskStatusBadge,
            { backgroundColor: item.status === 'completed' ? '#27ae60' : '#f39c12' },
          ]}
        >
          <Text style={styles.taskStatusText}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.taskOrderId}>
        Order: {item.order.orderId}
      </Text>
      <Text style={styles.taskClient}>
        Client: {item.order.clientDetails.clientName}
      </Text>
      
      <View style={styles.taskDetails}>
        <Text style={styles.taskDetailText}>
          Weight: {item.product.totalWeight?.toFixed(2) || '0.00'} kg
        </Text>
        <Text style={styles.taskDetailText}>
          Batch: {item.batchId || 'Not selected'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{assignedOrders.length}</Text>
          <Text style={styles.statLabel}>Assigned Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{availableOrders.length}</Text>
          <Text style={styles.statLabel}>Available Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{myTasks.length}</Text>
          <Text style={styles.statLabel}>My Tasks</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={onNavigateToOrders}
          >
            <Text style={styles.actionButtonText}>View All Orders</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={onNavigateToTasks}
          >
            <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
              My Tasks
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Assigned Orders */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assigned Orders ({assignedOrders.length})</Text>
        {assignedOrders.length > 0 ? (
          <FlatList
            data={assignedOrders.slice(0, 3)}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No assigned orders</Text>
          </View>
        )}
      </View>

      {/* Available Orders */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Orders ({availableOrders.length})</Text>
        {availableOrders.length > 0 ? (
          <FlatList
            data={availableOrders.slice(0, 3)}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No available orders</Text>
          </View>
        )}
      </View>

      {/* My Tasks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Tasks ({myTasks.length})</Text>
        {myTasks.length > 0 ? (
          <FlatList
            data={myTasks.slice(0, 3)}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No tasks assigned</Text>
          </View>
        )}
      </View>
    </ScrollView>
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
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#9b59b6',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#9b59b6',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#9b59b6',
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
    gap: 4,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  taskCard: {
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
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskProduct: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  taskStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  taskStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  taskOrderId: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  taskClient: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 8,
  },
  taskDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskDetailText: {
    fontSize: 12,
    color: '#7f8c8d',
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
