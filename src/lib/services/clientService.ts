import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { serverTimestamp } from 'firebase/firestore';
import { MobileClient } from '../api/mobileApi';

export class ClientService {
  // Create a new client (Sales Manager)
  static async createClient(clientData: Omit<MobileClient, 'id' | 'createdAt'>): Promise<MobileClient> {
    if (!db) throw new Error('Database not initialized');

    try {
      const docRef = await addDoc(collection(db, 'clients'), {
        ...clientData,
        createdAt: serverTimestamp()
      });
      
      return {
        id: docRef.id,
        ...clientData,
        createdAt: serverTimestamp()
      } as MobileClient;
    } catch (error) {
      console.error('Error creating client:', error);
      throw error;
    }
  }

  // Get all clients
  static async getClients(): Promise<MobileClient[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileClient[];
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw error;
    }
  }

  // Get client by ID
  static async getClientById(clientId: string): Promise<MobileClient | null> {
    if (!db) throw new Error('Database not initialized');

    try {
      const clientRef = doc(db, 'clients', clientId);
      const clientSnap = await getDoc(clientRef);
      
      if (clientSnap.exists()) {
        return {
          id: clientSnap.id,
          ...clientSnap.data()
        } as MobileClient;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching client by ID:', error);
      throw error;
    }
  }

  // Update client
  static async updateClient(clientId: string, clientData: Partial<MobileClient>): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const clientRef = doc(db, 'clients', clientId);
      await updateDoc(clientRef, {
        ...clientData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating client:', error);
      throw error;
    }
  }

  // Delete client
  static async deleteClient(clientId: string): Promise<void> {
    if (!db) throw new Error('Database not initialized');

    try {
      const clientRef = doc(db, 'clients', clientId);
      await deleteDoc(clientRef);
    } catch (error) {
      console.error('Error deleting client:', error);
      throw error;
    }
  }

  // Search clients by name or firm
  static async searchClients(searchTerm: string): Promise<MobileClient[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const allClients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileClient[];
      
      // Filter clients based on search term
      const filteredClients = allClients.filter(client => 
        client.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.firmName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone.includes(searchTerm)
      );
      
      return filteredClients;
    } catch (error) {
      console.error('Error searching clients:', error);
      throw error;
    }
  }

  // Subscribe to clients (real-time updates)
  static subscribeToClients(callback: (clients: MobileClient[]) => void): () => void {
    if (!db) throw new Error('Database not initialized');

    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const clients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileClient[];
      callback(clients);
    });
  }

  // Validate client data
  static validateClientData(clientData: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!clientData.clientName || clientData.clientName.trim() === '') {
      errors.push('Client name is required');
    }

    if (!clientData.firmName || clientData.firmName.trim() === '') {
      errors.push('Firm name is required');
    }

    if (!clientData.email || clientData.email.trim() === '') {
      errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientData.email)) {
      errors.push('Invalid email format');
    }

    if (!clientData.phone || clientData.phone.trim() === '') {
      errors.push('Phone number is required');
    } else if (!/^[0-9+\-\s()]+$/.test(clientData.phone)) {
      errors.push('Invalid phone number format');
    }

    if (!clientData.city || clientData.city.trim() === '') {
      errors.push('City is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
