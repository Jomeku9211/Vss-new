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

interface Task {
  id: string;
  orderId: string;
  product: {
    category: string;
    company: string;
    grade: string;
    color: string;
    coating: string;
    temper: string;
    guardFilm: string;
    totalWeight: number;
  };
  batchId: string;
  batchNumber: string;
  weightTaken: number;
  status: 'pending' | 'in_progress' | 'completed';
  startedAt?: string;
  completedAt?: string;
  order: {
    clientDetails: {
      clientName: string;
      firmName: string;
    };
  };
}

interface MyTasksScreenProps {
  onNavigateToTaskDetails: (task: Task) => void;
  onNavigateBack: () => void;
}

export const MyTasksScreen: React.FC<MyTasksScreenProps> = ({
  onNavigateToTaskDetails,
  onNavigateBack,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    filterTasks();
  }, [tasks, filter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getMyTasks();
      if (response.success && response.data) {
        setTasks(response.data);
      } else {
        Alert.alert('Error', response.error || 'Failed to load tasks');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const filterTasks = () => {
    let filtered = tasks;
    
    switch (filter) {
      case 'pending':
        filtered = tasks.filter(task => task.status === 'pending');
        break;
      case 'in_progress':
        filtered = tasks.filter(task => task.status === 'in_progress');
        break;
      case 'completed':
        filtered = tasks.filter(task => task.status === 'completed');
        break;
      default:
        filtered = tasks;
    }
    
    setFilteredTasks(filtered);
  };

  const handleStartTask = async (task: Task) => {
    Alert.alert(
      'Start Task',
      `Are you sure you want to start working on ${task.product.category}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: async () => {
            try {
              const response = await ApiService.startProductionTask({
                orderId: task.orderId,
                pickedProductId: task.id,
                batchId: task.batchId,
              });

              if (response.success) {
                setTasks(prev => 
                  prev.map(t => 
                    t.id === task.id 
                      ? { ...t, status: 'in_progress', startedAt: new Date().toISOString() }
                      : t
                  )
                );
                Alert.alert('Success', 'Task started successfully!');
              } else {
                Alert.alert('Error', response.error || 'Failed to start task');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to start task');
            }
          },
        },
      ]
    );
  };

  const handleCompleteTask = async (task: Task) => {
    Alert.alert(
      'Complete Task',
      `Are you sure you want to mark ${task.product.category} as completed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              const response = await ApiService.completeProductionTask({
                orderId: task.orderId,
                pickedProductId: task.id,
                actualWeight: task.weightTaken,
              });

              if (response.success) {
                setTasks(prev => 
                  prev.map(t => 
                    t.id === task.id 
                      ? { ...t, status: 'completed', completedAt: new Date().toISOString() }
                      : t
                  )
                );
                Alert.alert('Success', 'Task completed successfully!');
              } else {
                Alert.alert('Error', response.error || 'Failed to complete task');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to complete task');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#f39c12';
      case 'in_progress':
        return '#9b59b6';
      case 'completed':
        return '#27ae60';
      default:
        return '#95a5a6';
    }
  };

  const getStatusText = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <TouchableOpacity
      style={styles.taskCard}
      onPress={() => onNavigateToTaskDetails(item)}
    >
      <View style={styles.taskHeader}>
        <Text style={styles.taskProduct}>
          {item.product.category} - {item.product.company}
        </Text>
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
      
      <Text style={styles.taskOrderId}>
        Order: {item.orderId}
      </Text>
      <Text style={styles.taskClient}>
        Client: {item.order.clientDetails.clientName}
      </Text>
      
      <View style={styles.taskDetails}>
        <Text style={styles.taskDetailText}>
          Batch: {item.batchNumber}
        </Text>
        <Text style={styles.taskDetailText}>
          Weight: {item.weightTaken} kg
        </Text>
      </View>

      <View style={styles.taskSpecs}>
        <Text style={styles.specText}>
          {item.product.color} | {item.product.coating} | {item.product.temper}
        </Text>
      </View>

      {item.startedAt && (
        <Text style={styles.taskTime}>
          Started: {new Date(item.startedAt).toLocaleString()}
        </Text>
      )}

      {item.completedAt && (
        <Text style={styles.taskTime}>
          Completed: {new Date(item.completedAt).toLocaleString()}
        </Text>
      )}

      <View style={styles.taskActions}>
        {item.status === 'pending' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.startButton]}
            onPress={() => handleStartTask(item)}
          >
            <Text style={styles.actionButtonText}>Start Work</Text>
          </TouchableOpacity>
        )}
        
        {item.status === 'in_progress' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={() => handleCompleteTask(item)}
          >
            <Text style={styles.actionButtonText}>Mark Complete</Text>
          </TouchableOpacity>
        )}
        
        {item.status === 'completed' && (
          <View style={styles.completedIndicator}>
            <Text style={styles.completedText}>✓ Completed</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>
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
              All Tasks
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'pending' && styles.filterTabActive]}
            onPress={() => setFilter('pending')}
          >
            <Text style={[styles.filterTabText, filter === 'pending' && styles.filterTabTextActive]}>
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'in_progress' && styles.filterTabActive]}
            onPress={() => setFilter('in_progress')}
          >
            <Text style={[styles.filterTabText, filter === 'in_progress' && styles.filterTabTextActive]}>
              In Progress
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'completed' && styles.filterTabActive]}
            onPress={() => setFilter('completed')}
          >
            <Text style={[styles.filterTabText, filter === 'completed' && styles.filterTabTextActive]}>
              Completed
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {filter === 'pending' ? 'No pending tasks' : 
               filter === 'in_progress' ? 'No tasks in progress' :
               filter === 'completed' ? 'No completed tasks' : 'No tasks found'}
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
    color: '#9b59b6',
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
    backgroundColor: '#9b59b6',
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
    flex: 1,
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
    marginBottom: 4,
  },
  taskDetailText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  taskSpecs: {
    marginBottom: 8,
  },
  specText: {
    fontSize: 12,
    color: '#95a5a6',
  },
  taskTime: {
    fontSize: 10,
    color: '#95a5a6',
    marginBottom: 8,
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  startButton: {
    backgroundColor: '#3498db',
  },
  completeButton: {
    backgroundColor: '#27ae60',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  completedIndicator: {
    backgroundColor: '#d5f4e6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  completedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#27ae60',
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
