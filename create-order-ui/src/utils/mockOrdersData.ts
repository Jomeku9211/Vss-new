export interface Order {
  id: string;
  clientName: string;
  firm: string;
  city: string;
  deliveryDate: string;
  status: string;
  totalAmount: number;
  products: any[];
}
export const mockOrdersData: Order[] = [{
  id: 'ORD-2023-001',
  clientName: 'Rajesh Kumar',
  firm: 'Kumar Steel Works',
  city: 'Indore',
  deliveryDate: '2023-09-15',
  status: 'Delivered',
  totalAmount: 125000,
  products: []
}, {
  id: 'ORD-2023-002',
  clientName: 'Amit Sharma',
  firm: 'Sharma Metals',
  city: 'Bhopal',
  deliveryDate: '2023-09-20',
  status: 'Processing',
  totalAmount: 87500,
  products: []
}, {
  id: 'ORD-2023-003',
  clientName: 'Priya Patel',
  firm: 'Patel Industries',
  city: 'Jabalpur',
  deliveryDate: '2023-09-25',
  status: 'Pending',
  totalAmount: 62300,
  products: []
}, {
  id: 'ORD-2023-004',
  clientName: 'Sanjay Verma',
  firm: 'Verma Enterprises',
  city: 'Gwalior',
  deliveryDate: '2023-09-10',
  status: 'Cancelled',
  totalAmount: 45000,
  products: []
}, {
  id: 'ORD-2023-005',
  clientName: 'Neha Gupta',
  firm: 'Gupta Steel',
  city: 'Ujjain',
  deliveryDate: '2023-09-30',
  status: 'Pending',
  totalAmount: 92000,
  products: []
}];