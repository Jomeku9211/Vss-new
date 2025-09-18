// Shared types for all mobile apps
export interface User {
	id: string;
	email: string;
	role: 'sales_manager' | 'production_head' | 'production_incharge' | 'dispatch_manager';
	name: string;
	token: string;
}

export interface LoginRequest {
	username: string;
	password: string;
}

export interface LoginResponse {
	success: boolean;
	user?: User;
	token?: string;
	error?: string;
}

export interface Order {
	id: string;
	orderId: string;
	clientDetails: ClientDetails;
	products: Product[];
	status: OrderStatus;
	totalWeight: number;
	totalAmount: number;
	totalAmountWithGST: number;
	createdAt: string;
	approvalWorkflow: ApprovalWorkflow;
	productionAssignment: ProductionAssignment;
}

export type OrderStatus = 
	| 'pending_approval' 
	| 'approved' 
	| 'assigned' 
	| 'in_production' 
	| 'ready_for_dispatch' 
	| 'dispatched' 
	| 'cancelled';

export interface ClientDetails {
	clientName: string;
	firmName: string;
	email: string;
	phone: string;
	address: string;
	city: string;
	deliveryDate: string;
}

export interface Client extends ClientDetails {
	id: string;
}

export interface Product {
	category: string;
	company: string;
	grade: string;
	color: string;
	coating: string;
	temper: string;
	guardFilm: string;
	thickness: number;
	width: number;
	length: number;
	pieces: string;
	totalWeight: number;
	rate: string;
	includeGST: boolean;
	totalAmount: number;
	totalAmountWithGST: number;
	pricePerKg: number;
}

export interface ApprovalWorkflow {
	currentStatus: string;
	submittedAt: string;
	submittedBy: string;
	submittedByName: string;
	approvalHistory: ApprovalHistory[];
}

export interface ApprovalHistory {
	status: string;
	timestamp: string;
	actionBy: string;
	actionByName: string;
	notes: string;
}

export interface ProductionAssignment {
	assignedTo: string | null;
	assignedAt: string | null;
	assignedBy: string | null;
	productionIncharge: string | null;
	dispatchManager: string | null;
}

export interface Stock {
	id: string;
	product: string;
	company: string;
	grade: string;
	color: string;
	coating: string;
	temper: string;
	guardFilm: string;
	totalWeight: number;
	availableWeight: number;
	holdWeight: number;
	pricePerKg: number;
	entriesCount: number;
}

export interface Batch {
	id: string;
	batchNo: string;
	weight: number;
	createdAt: string;
	by: string;
	byName: string;
}

export interface CreateOrderRequest {
	clientDetails: ClientDetails;
	products: Array<{
		category: string;
		company: string;
		grade: string;
		color: string;
		coating: string;
		temper: string;
		guardFilm: string;
		thickness: number;
		width: number;
		length: number;
		pieces: string;
		rate: string;
		includeGST: boolean;
	}>;
}

export interface AssignOrderRequest {
	orderId: string;
	productionIncharge: string;
	dispatchManager: string;
	notes?: string;
}

export interface ProductionTaskRequest {
	orderId: string;
	productIndex: number;
	batchId: string;
	weightTaken: number;
	notes?: string;
}

export interface DispatchRequest {
	orderId: string;
	actualWeights: Array<{
		productIndex: number;
		actualWeight: number;
	}>;
	notes?: string;
}

export interface ApiResponse<T> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}
