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
} from 'react-native';
import { Order, User } from '../../shared/types';
import { ApiService } from '../../shared/services/ApiService';

interface OrderDetailsScreenProps {
  order: Order;
  onNavigateBack: () => void;
  onOrderUpdated: () => void;
}

interface TeamMember {
  id: string;
  name: string;
  role: 'production_incharge' | 'dispatch_manager';
  email: string;
}

export const OrderDetailsScreen: React.FC<OrderDetailsScreenProps> = ({
  order,
  onNavigateBack,
  onOrderUpdated,
}) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [selectedProductionIncharge, setSelectedProductionIncharge] = useState<string>('');
  const [selectedDispatchManager, setSelectedDispatchManager] = useState<string>('');
  const [assignmentNotes, setAssignmentNotes] = useState('');
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      // Mock team members - in real app, this would come from API
      const mockTeamMembers: TeamMember[] = [
        { id: '1', name: 'John Smith', role: 'production_incharge', email: 'john@vss.com' },
        { id: '2', name: 'Sarah Johnson', role: 'production_incharge', email: 'sarah@vss.com' },
        { id: '3', name: 'Mike Wilson', role: 'dispatch_manager', email: 'mike@vss.com' },
        { id: '4', name: 'Lisa Brown', role: 'dispatch_manager', email: 'lisa@vss.com' },
      ];
      setTeamMembers(mockTeamMembers);
    } catch (error) {
      console.error('Failed to load team members:', error);
    }
  };

  const handleApproveOrder = async () => {
    Alert.alert(
      'Approve Order',
      'Are you sure you want to approve this order?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await ApiService.approveOrder(order.id);
              if (response.success) {
                Alert.alert('Success', 'Order approved successfully!');
                onOrderUpdated();
                onNavigateBack();
              } else {
                Alert.alert('Error', response.error || 'Failed to approve order');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to approve order');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleRejectOrder = async () => {
    Alert.prompt(
      'Reject Order',
      'Please provide a reason for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          onPress: async (reason) => {
            if (!reason) {
              Alert.alert('Error', 'Please provide a reason for rejection');
              return;
            }
            
            setLoading(true);
            try {
              const response = await ApiService.rejectOrder(order.id, reason);
              if (response.success) {
                Alert.alert('Success', 'Order rejected successfully!');
                onOrderUpdated();
                onNavigateBack();
              } else {
                Alert.alert('Error', response.error || 'Failed to reject order');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to reject order');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleAssignOrder = async () => {
    if (!selectedProductionIncharge || !selectedDispatchManager) {
      Alert.alert('Error', 'Please select both Production Incharge and Dispatch Manager');
      return;
    }

    setLoading(true);
    try {
      const response = await ApiService.assignOrder({
        orderId: order.id,
        productionIncharge: selectedProductionIncharge,
        dispatchManager: selectedDispatchManager,
        notes: assignmentNotes,
      });

      if (response.success) {
        Alert.alert('Success', 'Order assigned successfully!');
        setShowAssignmentModal(false);
        onOrderUpdated();
        onNavigateBack();
      } else {
        Alert.alert('Error', response.error || 'Failed to assign order');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to assign order');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_approval':
        return '#f39c12';
      case 'approved':
        return '#27ae60';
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

  const renderProductItem = (product: any, index: number) => (
    <View key={index} style={styles.productCard}>
      <Text style={styles.productTitle}>
        {product.category} - {product.company} - {product.grade}
      </Text>
      
      <View style={styles.productDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Color:</Text>
          <Text style={styles.detailValue}>{product.color}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Coating:</Text>
          <Text style={styles.detailValue}>{product.coating}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Temper:</Text>
          <Text style={styles.detailValue}>{product.temper}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Guard Film:</Text>
          <Text style={styles.detailValue}>{product.guardFilm}</Text>
        </View>
      </View>
      
      <View style={styles.dimensionsRow}>
        <View style={styles.dimensionItem}>
          <Text style={styles.dimensionLabel}>Thickness</Text>
          <Text style={styles.dimensionValue}>{product.thickness}mm</Text>
        </View>
        <View style={styles.dimensionItem}>
          <Text style={styles.dimensionLabel}>Width</Text>
          <Text style={styles.dimensionValue}>{product.width}mm</Text>
        </View>
        <View style={styles.dimensionItem}>
          <Text style={styles.dimensionLabel}>Length</Text>
          <Text style={styles.dimensionValue}>{product.length}mm</Text>
        </View>
        <View style={styles.dimensionItem}>
          <Text style={styles.dimensionLabel}>Pieces</Text>
          <Text style={styles.dimensionValue}>{product.pieces}</Text>
        </View>
      </View>
      
      <View style={styles.productSummary}>
        <Text style={styles.summaryText}>
          Weight: {product.totalWeight?.toFixed(2) || '0.00'} kg
        </Text>
        <Text style={styles.summaryText}>
          Rate: ₹{product.rate}/kg
        </Text>
        <Text style={styles.summaryText}>
          Amount: ₹{product.totalAmountWithGST?.toFixed(2) || '0.00'}
        </Text>
      </View>
    </View>
  );

  const renderAssignmentModal = () => (
    <Modal
      visible={showAssignmentModal}
      animationType="slide"
      transparent={true}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Assign Order to Team</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Production Incharge *</Text>
            <FlatList
              data={teamMembers.filter(member => member.role === 'production_incharge')}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.teamMemberCard,
                    selectedProductionIncharge === item.id && styles.teamMemberCardSelected,
                  ]}
                  onPress={() => setSelectedProductionIncharge(item.id)}
                >
                  <Text style={styles.teamMemberName}>{item.name}</Text>
                  <Text style={styles.teamMemberEmail}>{item.email}</Text>
                </TouchableOpacity>
              )}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Dispatch Manager *</Text>
            <FlatList
              data={teamMembers.filter(member => member.role === 'dispatch_manager')}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.teamMemberCard,
                    selectedDispatchManager === item.id && styles.teamMemberCardSelected,
                  ]}
                  onPress={() => setSelectedDispatchManager(item.id)}
                >
                  <Text style={styles.teamMemberName}>{item.name}</Text>
                  <Text style={styles.teamMemberEmail}>{item.email}</Text>
                </TouchableOpacity>
              )}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Assignment Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={assignmentNotes}
              onChangeText={setAssignmentNotes}
              placeholder="Enter any special instructions..."
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowAssignmentModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.primaryButton]}
              onPress={handleAssignOrder}
              disabled={loading}
            >
              <Text style={[styles.modalButtonText, styles.primaryButtonText]}>
                {loading ? 'Assigning...' : 'Assign Order'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Order Details</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onNavigateBack}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>{order.orderId}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(order.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusText(order.status)}
            </Text>
          </View>
        </View>

        {/* Client Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Information</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Client Name</Text>
            <Text style={styles.infoValue}>{order.clientDetails.clientName}</Text>
            
            <Text style={styles.infoLabel}>Firm Name</Text>
            <Text style={styles.infoValue}>{order.clientDetails.firmName}</Text>
            
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{order.clientDetails.email}</Text>
            
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{order.clientDetails.phone}</Text>
            
            <Text style={styles.infoLabel}>City</Text>
            <Text style={styles.infoValue}>{order.clientDetails.city}</Text>
            
            <Text style={styles.infoLabel}>Delivery Date</Text>
            <Text style={styles.infoValue}>{order.clientDetails.deliveryDate}</Text>
          </View>
        </View>

        {/* Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Products ({order.products.length})</Text>
          {order.products.map((product, index) => renderProductItem(product, index))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Weight:</Text>
              <Text style={styles.summaryValue}>{order.totalWeight.toFixed(2)} kg</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Amount:</Text>
              <Text style={styles.summaryValue}>₹{order.totalAmountWithGST.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Created:</Text>
              <Text style={styles.summaryValue}>
                {new Date(order.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        {order.status === 'pending_approval' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={handleApproveOrder}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>Approve Order</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={handleRejectOrder}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>Reject Order</Text>
            </TouchableOpacity>
          </View>
        )}

        {order.status === 'approved' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.assignButton]}
              onPress={() => setShowAssignmentModal(true)}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>Assign to Team</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Assignment Information */}
        {order.productionAssignment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assignment Details</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Production Incharge</Text>
              <Text style={styles.infoValue}>
                {order.productionAssignment.productionIncharge || 'Not assigned'}
              </Text>
              
              <Text style={styles.infoLabel}>Dispatch Manager</Text>
              <Text style={styles.infoValue}>
                {order.productionAssignment.dispatchManager || 'Not assigned'}
              </Text>
              
              {order.productionAssignment.assignedAt && (
                <>
                  <Text style={styles.infoLabel}>Assigned At</Text>
                  <Text style={styles.infoValue}>
                    {new Date(order.productionAssignment.assignedAt).toLocaleString()}
                  </Text>
                </>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {renderAssignmentModal()}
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
    paddingHorizontal: 12,
    paddingVertical: 6,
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
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7f8c8d',
    marginTop: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#2c3e50',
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
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  productDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  detailValue: {
    fontSize: 14,
    color: '#2c3e50',
    fontWeight: '500',
  },
  dimensionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dimensionItem: {
    alignItems: 'center',
  },
  dimensionLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  dimensionValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  productSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  summaryText: {
    fontSize: 12,
    color: '#7f8c8d',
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
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#27ae60',
  },
  rejectButton: {
    backgroundColor: '#e74c3c',
  },
  assignButton: {
    backgroundColor: '#3498db',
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
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 20,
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
  teamMemberCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  teamMemberCardSelected: {
    borderColor: '#9b59b6',
    backgroundColor: '#f8f9ff',
  },
  teamMemberName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 4,
  },
  teamMemberEmail: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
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
});
