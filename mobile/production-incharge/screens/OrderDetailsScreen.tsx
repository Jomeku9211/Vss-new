import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { Order, Stock } from '../../shared/types';
import { ApiService } from '../../shared/services/ApiService';

interface OrderDetailsScreenProps {
  order: Order;
  onNavigateBack: () => void;
  onOrderUpdated: () => void;
}

interface Batch {
  id: string;
  batchNumber: string;
  totalWeight: number;
  availableWeight: number;
  holdWeight: number;
  location?: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
}

interface PickedProduct {
  id: string;
  product: any;
  batchId: string;
  batchNumber: string;
  weightTaken: number;
  status: 'pending' | 'in_progress' | 'completed';
  startedAt?: string;
  completedAt?: string;
}

export const OrderDetailsScreen: React.FC<OrderDetailsScreenProps> = ({
  order,
  onNavigateBack,
  onOrderUpdated,
}) => {
  const [pickedProducts, setPickedProducts] = useState<PickedProduct[]>([]);
  const [availableBatches, setAvailableBatches] = useState<Batch[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [weightToTake, setWeightToTake] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPickedProducts();
    loadAvailableBatches();
  }, [order]);

  const loadPickedProducts = async () => {
    try {
      const response = await ApiService.getPickedProducts(order.id);
      if (response.success && response.data) {
        setPickedProducts(response.data);
      }
    } catch (error) {
      console.error('Failed to load picked products:', error);
    }
  };

  const loadAvailableBatches = async () => {
    try {
      // Mock data - in real app, this would filter by product specifications
      const mockBatches: Batch[] = [
        {
          id: '1',
          batchNumber: 'A2B3',
          totalWeight: 1000,
          availableWeight: 800,
          holdWeight: 200,
          location: 'Warehouse A',
          grade: 'A',
          color: 'Blue',
          coating: 'Galvanized',
          temper: 'H1',
          guardFilm: 'Yes',
        },
        {
          id: '2',
          batchNumber: 'C4D5',
          totalWeight: 1500,
          availableWeight: 1200,
          holdWeight: 300,
          location: 'Warehouse B',
          grade: 'A',
          color: 'Blue',
          coating: 'Galvanized',
          temper: 'H1',
          guardFilm: 'Yes',
        },
      ];
      setAvailableBatches(mockBatches);
    } catch (error) {
      console.error('Failed to load batches:', error);
    }
  };

  const handlePickProduct = (product: any) => {
    setSelectedProduct(product);
    setShowBatchModal(true);
  };

  const handleSelectBatch = (batch: Batch) => {
    setSelectedBatch(batch);
    setWeightToTake(product.totalWeight?.toString() || '');
  };

  const handleConfirmPick = async () => {
    if (!selectedProduct || !selectedBatch || !weightToTake) {
      Alert.alert('Error', 'Please select a batch and enter weight to take');
      return;
    }

    const weight = parseFloat(weightToTake);
    const availableWeight = selectedBatch.availableWeight || (selectedBatch.totalWeight - (selectedBatch.holdWeight || 0));
    if (weight <= 0 || weight > availableWeight) {
      Alert.alert('Error', 'Invalid weight amount');
      return;
    }

    setLoading(true);
    try {
      const pickedProduct: PickedProduct = {
        id: Date.now().toString(),
        product: selectedProduct,
        batchId: selectedBatch.id,
        batchNumber: selectedBatch.batchNumber,
        weightTaken: weight,
        status: 'pending',
      };

      const response = await ApiService.pickProduct({
        orderId: order.id,
        productId: selectedProduct.id || selectedProduct.category,
        batchId: selectedBatch.id,
        weightTaken: weight,
      });

      if (response.success) {
        setPickedProducts(prev => [...prev, pickedProduct]);
        setShowBatchModal(false);
        setSelectedProduct(null);
        setSelectedBatch(null);
        setWeightToTake('');
        Alert.alert('Success', 'Product picked successfully!');
      } else {
        Alert.alert('Error', response.error || 'Failed to pick product');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick product');
    } finally {
      setLoading(false);
    }
  };

  const handleStartWork = async (pickedProduct: PickedProduct) => {
    setLoading(true);
    try {
      const response = await ApiService.startProductionTask({
        orderId: order.id,
        pickedProductId: pickedProduct.id,
        batchId: pickedProduct.batchId,
      });

      if (response.success) {
        setPickedProducts(prev => 
          prev.map(p => 
            p.id === pickedProduct.id 
              ? { ...p, status: 'in_progress', startedAt: new Date().toISOString() }
              : p
          )
        );
        Alert.alert('Success', 'Work started successfully!');
      } else {
        Alert.alert('Error', response.error || 'Failed to start work');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start work');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteWork = async (pickedProduct: PickedProduct) => {
    Alert.alert(
      'Complete Work',
      'Are you sure you want to mark this task as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await ApiService.completeProductionTask({
                orderId: order.id,
                pickedProductId: pickedProduct.id,
                actualWeight: pickedProduct.weightTaken,
              });

              if (response.success) {
                setPickedProducts(prev => 
                  prev.map(p => 
                    p.id === pickedProduct.id 
                      ? { ...p, status: 'completed', completedAt: new Date().toISOString() }
                      : p
                  )
                );
                Alert.alert('Success', 'Work completed successfully!');
                onOrderUpdated();
              } else {
                Alert.alert('Error', response.error || 'Failed to complete work');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to complete work');
            } finally {
              setLoading(false);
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

  const renderProductItem = (product: any, index: number) => {
    const pickedProduct = pickedProducts.find(p => p.product.category === product.category);
    
    return (
      <View key={index} style={styles.productCard}>
        <View style={styles.productHeader}>
          <Text style={styles.productTitle}>
            {product.category} - {product.company} - {product.grade}
          </Text>
          {pickedProduct ? (
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(pickedProduct.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusText(pickedProduct.status)}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.pickButton}
              onPress={() => handlePickProduct(product)}
            >
              <Text style={styles.pickButtonText}>Pick Product</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.productDetails}>
          <Text style={styles.productDetailText}>
            Color: {product.color} | Coating: {product.coating}
          </Text>
          <Text style={styles.productDetailText}>
            Temper: {product.temper} | Guard Film: {product.guardFilm}
          </Text>
          <Text style={styles.productDetailText}>
            Weight: {product.totalWeight?.toFixed(2) || '0.00'} kg
          </Text>
        </View>

        {pickedProduct && (
          <View style={styles.pickedProductInfo}>
            <Text style={styles.pickedProductText}>
              Batch: {pickedProduct.batchNumber} | Weight: {pickedProduct.weightTaken} kg
            </Text>
            <View style={styles.actionButtons}>
              {pickedProduct.status === 'pending' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.startButton]}
                  onPress={() => handleStartWork(pickedProduct)}
                  disabled={loading}
                >
                  <Text style={styles.actionButtonText}>Start Work</Text>
                </TouchableOpacity>
              )}
              {pickedProduct.status === 'in_progress' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.completeButton]}
                  onPress={() => handleCompleteWork(pickedProduct)}
                  disabled={loading}
                >
                  <Text style={styles.actionButtonText}>Mark Complete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderBatchModal = () => (
    <Modal
      visible={showBatchModal}
      animationType="slide"
      transparent={true}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Batch for {selectedProduct?.category}</Text>
          
          <FlatList
            data={availableBatches}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.batchCard,
                  selectedBatch?.id === item.id && styles.batchCardSelected,
                ]}
                onPress={() => handleSelectBatch(item)}
              >
                <Text style={styles.batchNumber}>{item.batchNumber}</Text>
                <Text style={styles.batchDetails}>
                  Available: {item.availableWeight || (item.totalWeight - (item.holdWeight || 0))} kg | Total: {item.totalWeight} kg
                </Text>
                <Text style={styles.batchLocation}>
                  {item.location} | Grade: {item.grade}
                </Text>
              </TouchableOpacity>
            )}
          />

          {selectedBatch && (
            <View style={styles.weightInputContainer}>
              <Text style={styles.weightLabel}>Weight to Take (kg)</Text>
              <TextInput
                style={styles.weightInput}
                value={weightToTake}
                onChangeText={setWeightToTake}
                placeholder="Enter weight"
                keyboardType="numeric"
              />
              <Text style={styles.weightHint}>
                Available: {selectedBatch.availableWeight || (selectedBatch.totalWeight - (selectedBatch.holdWeight || 0))} kg
              </Text>
            </View>
          )}

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowBatchModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.primaryButton]}
              onPress={handleConfirmPick}
              disabled={!selectedBatch || !weightToTake || loading}
            >
              <Text style={[styles.modalButtonText, styles.primaryButtonText]}>
                {loading ? 'Picking...' : 'Pick Product'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (!order) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={onNavigateBack}>
          <View style={styles.backArrowContainer}>
            <Text style={styles.backArrow}>←</Text>
          </View>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Order not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Order Details</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onNavigateBack}
        >
          <View style={styles.backArrowContainer}>
            <Text style={styles.backArrow}>←</Text>
          </View>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>{order.orderId}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: '#3498db' },
            ]}
          >
            <Text style={styles.statusText}>
              {order.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Client Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Information</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              {order.clientDetails.clientName} ({order.clientDetails.firmName})
            </Text>
            <Text style={styles.infoText}>
              {order.clientDetails.email} | {order.clientDetails.phone}
            </Text>
            <Text style={styles.infoText}>
              {order.clientDetails.city} | Delivery: {order.clientDetails.deliveryDate}
            </Text>
          </View>
        </View>

        {/* Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Products ({order.products.length}) - Pick and Work
          </Text>
          {order.products.map((product, index) => renderProductItem(product, index))}
        </View>

        {/* Picked Products Summary */}
        {pickedProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Picked Products ({pickedProducts.length})</Text>
            {pickedProducts.map((pickedProduct) => (
              <View key={pickedProduct.id} style={styles.pickedProductCard}>
                <Text style={styles.pickedProductTitle}>
                  {pickedProduct.product.category} - Batch {pickedProduct.batchNumber}
                </Text>
                <Text style={styles.pickedProductDetails}>
                  Weight: {pickedProduct.weightTaken} kg | Status: {getStatusText(pickedProduct.status)}
                </Text>
                {pickedProduct.startedAt && (
                  <Text style={styles.pickedProductDetails}>
                    Started: {new Date(pickedProduct.startedAt).toLocaleString()}
                  </Text>
                )}
                {pickedProduct.completedAt && (
                  <Text style={styles.pickedProductDetails}>
                    Completed: {new Date(pickedProduct.completedAt).toLocaleString()}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {renderBatchModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  backArrowContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
    textAlign: 'center',
  },
  backArrow: {
    fontSize: 18,
    color: '#9b59b6',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 18,
  },
  backButtonText: {
    fontSize: 16,
    color: '#9b59b6',
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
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
  infoCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#2c3e50',
    marginBottom: 4,
  },
  productCard: {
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
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    flex: 1,
  },
  pickButton: {
    backgroundColor: '#9b59b6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  pickButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  productDetails: {
    marginBottom: 12,
  },
  productDetailText: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  pickedProductInfo: {
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
    paddingTop: 12,
  },
  pickedProductText: {
    fontSize: 14,
    color: '#2c3e50',
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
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
  pickedProductCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  pickedProductTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  pickedProductDetails: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
    textAlign: 'center',
  },
  batchCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  batchCardSelected: {
    borderColor: '#9b59b6',
    backgroundColor: '#f8f9ff',
  },
  batchNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  batchDetails: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  batchLocation: {
    fontSize: 12,
    color: '#95a5a6',
  },
  weightInputContainer: {
    marginTop: 16,
  },
  weightLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 8,
  },
  weightInput: {
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  weightHint: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  primaryButton: {
    backgroundColor: '#9b59b6',
    borderColor: '#9b59b6',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  primaryButtonText: {
    color: '#fff',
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
