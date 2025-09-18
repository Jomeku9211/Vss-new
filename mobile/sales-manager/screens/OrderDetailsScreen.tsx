import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Order } from '../../shared/types';

interface OrderDetailsScreenProps {
  route: {
    params: {
      order: Order;
    };
  };
}

export const OrderDetailsScreen: React.FC<OrderDetailsScreenProps> = ({ route }) => {
  const { order } = route.params;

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

  return (
    <ScrollView style={styles.container}>
      {/* Order Header */}
      <View style={styles.header}>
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
          
          {order.clientDetails.address && (
            <>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{order.clientDetails.address}</Text>
            </>
          )}
        </View>
      </View>

      {/* Products */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Products ({order.products.length})</Text>
        {order.products.map((product, index) => (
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
                Weight: {product.totalWeight.toFixed(2)} kg
              </Text>
              <Text style={styles.summaryText}>
                Rate: ₹{product.rate}/kg
              </Text>
              <Text style={styles.summaryText}>
                Amount: ₹{product.totalAmountWithGST.toFixed(2)} 
                {product.includeGST ? ' (With GST)' : ' (Without GST)'}
              </Text>
            </View>
          </View>
        ))}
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

      {/* Approval Workflow */}
      {order.approvalWorkflow && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Approval History</Text>
          <View style={styles.workflowCard}>
            {order.approvalWorkflow.approvalHistory.map((history, index) => (
              <View key={index} style={styles.workflowItem}>
                <Text style={styles.workflowStatus}>
                  {history.status.replace('_', ' ').toUpperCase()}
                </Text>
                <Text style={styles.workflowUser}>
                  by {history.actionByName}
                </Text>
                <Text style={styles.workflowTime}>
                  {new Date(history.timestamp).toLocaleString()}
                </Text>
                {history.notes && (
                  <Text style={styles.workflowNotes}>{history.notes}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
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
  workflowCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  workflowItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  workflowStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  workflowUser: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 2,
  },
  workflowTime: {
    fontSize: 12,
    color: '#95a5a6',
    marginTop: 2,
  },
  workflowNotes: {
    fontSize: 12,
    color: '#34495e',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
