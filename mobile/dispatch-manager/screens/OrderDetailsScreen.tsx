import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  Share,
} from 'react-native';
import { Order } from '../../shared/types';
import { ApiService } from '../../shared/services/ApiService';
import { PDFGenerator } from '../../shared/utils/PDFGenerator';

interface OrderDetailsScreenProps {
  order: Order;
  onNavigateBack: () => void;
  onOrderUpdated: () => void;
}

interface ProductWeight {
  productId: string;
  originalWeight: number;
  actualWeight: number;
  weightDifference: number;
}

export const OrderDetailsScreen: React.FC<OrderDetailsScreenProps> = ({
  order,
  onNavigateBack,
  onOrderUpdated,
}) => {
  const [productWeights, setProductWeights] = useState<ProductWeight[]>([]);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [actualWeight, setActualWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  useEffect(() => {
    initializeProductWeights();
  }, [order]);

  const initializeProductWeights = () => {
    const weights = order.products.map((product, index) => ({
      productId: product.id || index.toString(),
      originalWeight: product.totalWeight || 0,
      actualWeight: 0,
      weightDifference: 0,
    }));
    setProductWeights(weights);
  };

  const handleWeightEntry = (product: any) => {
    setSelectedProduct(product);
    const existingWeight = productWeights.find(w => w.productId === (product.id || product.category));
    setActualWeight(existingWeight?.actualWeight.toString() || '');
    setShowWeightModal(true);
  };

  const handleConfirmWeight = () => {
    if (!selectedProduct || !actualWeight) {
      Alert.alert('Error', 'Please enter actual weight');
      return;
    }

    const weight = parseFloat(actualWeight);
    if (weight <= 0) {
      Alert.alert('Error', 'Weight must be greater than 0');
      return;
    }

    const productId = selectedProduct.id || selectedProduct.category;
    setProductWeights(prev => 
      prev.map(w => 
        w.productId === productId 
          ? { 
              ...w, 
              actualWeight: weight, 
              weightDifference: weight - w.originalWeight 
            }
          : w
      )
    );

    setShowWeightModal(false);
    setSelectedProduct(null);
    setActualWeight('');
  };

  const calculateTotalWeightDifference = () => {
    return productWeights.reduce((sum, pw) => sum + pw.weightDifference, 0);
  };

  const handleCompleteDispatch = async () => {
    const unenteredWeights = productWeights.filter(pw => pw.actualWeight === 0);
    if (unenteredWeights.length > 0) {
      Alert.alert('Error', 'Please enter actual weights for all products');
      return;
    }

    Alert.alert(
      'Complete Dispatch',
      'Are you sure you want to complete this dispatch? This will update inventory and mark the order as dispatched.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await ApiService.completeDispatch({
                orderId: order.id,
                productWeights: productWeights.map(pw => ({
                  productId: pw.productId,
                  originalWeight: pw.originalWeight,
                  actualWeight: pw.actualWeight,
                  weightDifference: pw.weightDifference,
                })),
              });

              if (response.success) {
                Alert.alert('Success', 'Dispatch completed successfully!');
                onOrderUpdated();
                onNavigateBack();
              } else {
                Alert.alert('Error', response.error || 'Failed to complete dispatch');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to complete dispatch');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleGenerateDispatchPDF = async () => {
    const unenteredWeights = productWeights.filter(pw => pw.actualWeight === 0);
    if (unenteredWeights.length > 0) {
      Alert.alert('Error', 'Please enter actual weights for all products before generating PDF');
      return;
    }

    setGeneratingPDF(true);
    try {
      const pdfData = {
        orderId: order.orderId,
        clientDetails: order.clientDetails,
        products: order.products.map((product, index) => {
          const weight = productWeights.find(w => w.productId === (product.id || index.toString()));
          return {
            ...product,
            originalWeight: weight?.originalWeight || 0,
            actualWeight: weight?.actualWeight || 0,
            weightDifference: weight?.weightDifference || 0,
          };
        }),
        totalOriginalWeight: order.totalWeight,
        totalActualWeight: productWeights.reduce((sum, pw) => sum + pw.actualWeight, 0),
        totalWeightDifference: calculateTotalWeightDifference(),
        dispatchDate: new Date().toLocaleDateString(),
        dispatchTime: new Date().toLocaleTimeString(),
      };

      const pdfPath = await PDFGenerator.generateDispatchPDF(pdfData);
      
      Alert.alert(
        'PDF Generated',
        'Dispatch PDF has been generated successfully!',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Share via WhatsApp',
            onPress: () => sharePDF(pdfPath),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
    } finally {
      setGeneratingPDF(false);
    }
  };

  const sharePDF = async (pdfPath: string) => {
    try {
      await Share.share({
        url: pdfPath,
        title: `Dispatch Order ${order.orderId}`,
        message: `Dispatch Order ${order.orderId} - Order dispatched from warehouse`,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share PDF');
    }
  };

  const getWeightDifferenceColor = (difference: number) => {
    if (difference > 0) return '#e74c3c'; // Red for excess
    if (difference < 0) return '#27ae60'; // Green for less
    return '#7f8c8d'; // Gray for exact
  };

  const getWeightDifferenceText = (difference: number) => {
    if (difference > 0) return `+${difference.toFixed(2)} kg`;
    if (difference < 0) return `${difference.toFixed(2)} kg`;
    return '0.00 kg';
  };

  const renderProductItem = (product: any, index: number) => {
    const productId = product.id || index.toString();
    const weight = productWeights.find(w => w.productId === productId);
    
    return (
      <View key={index} style={styles.productCard}>
        <View style={styles.productHeader}>
          <Text style={styles.productTitle}>
            {product.category} - {product.company} - {product.grade}
          </Text>
          <TouchableOpacity
            style={styles.weightButton}
            onPress={() => handleWeightEntry(product)}
          >
            <Text style={styles.weightButtonText}>
              {weight?.actualWeight ? 'Edit Weight' : 'Enter Weight'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.productDetails}>
          <Text style={styles.productDetailText}>
            Color: {product.color} | Coating: {product.coating}
          </Text>
          <Text style={styles.productDetailText}>
            Temper: {product.temper} | Guard Film: {product.guardFilm}
          </Text>
        </View>

        <View style={styles.weightSection}>
          <View style={styles.weightRow}>
            <Text style={styles.weightLabel}>Original Weight:</Text>
            <Text style={styles.weightValue}>{weight?.originalWeight.toFixed(2) || '0.00'} kg</Text>
          </View>
          
          {weight?.actualWeight > 0 && (
            <>
              <View style={styles.weightRow}>
                <Text style={styles.weightLabel}>Actual Weight:</Text>
                <Text style={styles.weightValue}>{weight.actualWeight.toFixed(2)} kg</Text>
              </View>
              <View style={styles.weightRow}>
                <Text style={styles.weightLabel}>Difference:</Text>
                <Text style={[
                  styles.weightValue,
                  { color: getWeightDifferenceColor(weight.weightDifference) }
                ]}>
                  {getWeightDifferenceText(weight.weightDifference)}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>
    );
  };

  const renderWeightModal = () => (
    <Modal
      visible={showWeightModal}
      animationType="slide"
      transparent={true}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            Enter Actual Weight for {selectedProduct?.category}
          </Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Original Weight</Text>
            <Text style={styles.originalWeight}>
              {selectedProduct?.totalWeight?.toFixed(2) || '0.00'} kg
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Actual Weight (kg) *</Text>
            <TextInput
              style={styles.input}
              value={actualWeight}
              onChangeText={setActualWeight}
              placeholder="Enter actual weight"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowWeightModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.primaryButton]}
              onPress={handleConfirmWeight}
            >
              <Text style={[styles.modalButtonText, styles.primaryButtonText]}>
                Confirm Weight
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

  const allWeightsEntered = productWeights.every(pw => pw.actualWeight > 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dispatch Order Details</Text>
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
              { backgroundColor: '#e67e22' },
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

        {/* Products with Weight Entry */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Products - Enter Actual Weights ({order.products.length})
          </Text>
          {order.products.map((product, index) => renderProductItem(product, index))}
        </View>

        {/* Weight Summary */}
        {allWeightsEntered && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Weight Summary</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Original Weight:</Text>
                <Text style={styles.summaryValue}>{order.totalWeight.toFixed(2)} kg</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Actual Weight:</Text>
                <Text style={styles.summaryValue}>
                  {productWeights.reduce((sum, pw) => sum + pw.actualWeight, 0).toFixed(2)} kg
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Difference:</Text>
                <Text style={[
                  styles.summaryValue,
                  { color: getWeightDifferenceColor(calculateTotalWeightDifference()) }
                ]}>
                  {getWeightDifferenceText(calculateTotalWeightDifference())}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.pdfButton]}
            onPress={handleGenerateDispatchPDF}
            disabled={!allWeightsEntered || generatingPDF}
          >
            <Text style={styles.actionButtonText}>
              {generatingPDF ? 'Generating PDF...' : 'Generate Dispatch PDF'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={handleCompleteDispatch}
            disabled={!allWeightsEntered || loading}
          >
            <Text style={styles.actionButtonText}>
              {loading ? 'Completing...' : 'Complete Dispatch'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {renderWeightModal()}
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
    color: '#e67e22',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 18,
  },
  backButtonText: {
    fontSize: 16,
    color: '#e67e22',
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
  weightButton: {
    backgroundColor: '#e67e22',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  weightButtonText: {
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
  weightSection: {
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
    paddingTop: 12,
  },
  weightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  weightLabel: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  weightValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  actionButtons: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  pdfButton: {
    backgroundColor: '#3498db',
  },
  completeButton: {
    backgroundColor: '#27ae60',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
    maxWidth: '400px',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 8,
  },
  originalWeight: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7f8c8d',
    textAlign: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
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
    backgroundColor: '#e67e22',
    borderColor: '#e67e22',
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
