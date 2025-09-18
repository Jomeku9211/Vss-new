import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  getDoc
} from 'firebase/firestore';
import { MobileStock } from '../api/mobileApi';

export class MobileStockService {
  // Get all available stocks
  static async getAvailableStocks(): Promise<MobileStock[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks'),
        where('availableWeight', '>', 0),
        orderBy('availableWeight', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
    } catch (error) {
      console.error('Error fetching available stocks:', error);
      throw error;
    }
  }

  // Get stocks by product category
  static async getStocksByCategory(category: string): Promise<MobileStock[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks'),
        where('product', '==', category),
        where('availableWeight', '>', 0),
        orderBy('availableWeight', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
    } catch (error) {
      console.error('Error fetching stocks by category:', error);
      throw error;
    }
  }

  // Get stocks by company
  static async getStocksByCompany(company: string): Promise<MobileStock[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks'),
        where('company', '==', company),
        where('availableWeight', '>', 0),
        orderBy('availableWeight', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
    } catch (error) {
      console.error('Error fetching stocks by company:', error);
      throw error;
    }
  }

  // Get stocks by grade
  static async getStocksByGrade(grade: string): Promise<MobileStock[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks'),
        where('grade', '==', grade),
        where('availableWeight', '>', 0),
        orderBy('availableWeight', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
    } catch (error) {
      console.error('Error fetching stocks by grade:', error);
      throw error;
    }
  }

  // Get stock by ID
  static async getStockById(stockId: string): Promise<MobileStock | null> {
    if (!db) throw new Error('Database not initialized');

    try {
      const stockRef = doc(db, 'stocks', stockId);
      const stockSnap = await getDoc(stockRef);
      
      if (stockSnap.exists()) {
        return {
          id: stockSnap.id,
          ...stockSnap.data()
        } as MobileStock;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching stock by ID:', error);
      throw error;
    }
  }

  // Search stocks by multiple criteria
  static async searchStocks(criteria: {
    product?: string;
    company?: string;
    grade?: string;
    color?: string;
    coating?: string;
    temper?: string;
    guardFilm?: string;
    minWeight?: number;
    maxWeight?: number;
  }): Promise<MobileStock[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      let q = query(
        collection(db, 'stocks'),
        where('availableWeight', '>', 0)
      );

      // Add filters based on criteria
      if (criteria.product) {
        q = query(q, where('product', '==', criteria.product));
      }
      if (criteria.company) {
        q = query(q, where('company', '==', criteria.company));
      }
      if (criteria.grade) {
        q = query(q, where('grade', '==', criteria.grade));
      }
      if (criteria.color) {
        q = query(q, where('color', '==', criteria.color));
      }
      if (criteria.coating) {
        q = query(q, where('coating', '==', criteria.coating));
      }
      if (criteria.temper) {
        q = query(q, where('temper', '==', criteria.temper));
      }
      if (criteria.guardFilm) {
        q = query(q, where('guardFilm', '==', criteria.guardFilm));
      }
      if (criteria.minWeight) {
        q = query(q, where('availableWeight', '>=', criteria.minWeight));
      }
      if (criteria.maxWeight) {
        q = query(q, where('availableWeight', '<=', criteria.maxWeight));
      }

      q = query(q, orderBy('availableWeight', 'desc'));
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
    } catch (error) {
      console.error('Error searching stocks:', error);
      throw error;
    }
  }

  // Get stock batches for production
  static async getStockBatches(stockId: string): Promise<any[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks', stockId, 'entries'),
        orderBy('at', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching stock batches:', error);
      throw error;
    }
  }

  // Get product categories
  static async getProductCategories(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const categories = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.product) {
          categories.add(data.product);
        }
      });
      
      return Array.from(categories).sort();
    } catch (error) {
      console.error('Error fetching product categories:', error);
      throw error;
    }
  }

  // Get companies
  static async getCompanies(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const companies = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.company) {
          companies.add(data.company);
        }
      });
      
      return Array.from(companies).sort();
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  }

  // Get grades
  static async getGrades(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const grades = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.grade) {
          grades.add(data.grade);
        }
      });
      
      return Array.from(grades).sort();
    } catch (error) {
      console.error('Error fetching grades:', error);
      throw error;
    }
  }

  // Get colors
  static async getColors(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const colors = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.color) {
          colors.add(data.color);
        }
      });
      
      return Array.from(colors).sort();
    } catch (error) {
      console.error('Error fetching colors:', error);
      throw error;
    }
  }

  // Get coatings
  static async getCoatings(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const coatings = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.coating) {
          coatings.add(data.coating);
        }
      });
      
      return Array.from(coatings).sort();
    } catch (error) {
      console.error('Error fetching coatings:', error);
      throw error;
    }
  }

  // Get tempers
  static async getTempers(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const tempers = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.temper) {
          tempers.add(data.temper);
        }
      });
      
      return Array.from(tempers).sort();
    } catch (error) {
      console.error('Error fetching tempers:', error);
      throw error;
    }
  }

  // Get guard films
  static async getGuardFilms(): Promise<string[]> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(collection(db, 'stocks'));
      const snapshot = await getDocs(q);
      
      const guardFilms = new Set<string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.guardFilm) {
          guardFilms.add(data.guardFilm);
        }
      });
      
      return Array.from(guardFilms).sort();
    } catch (error) {
      console.error('Error fetching guard films:', error);
      throw error;
    }
  }

  // Subscribe to stocks (real-time updates)
  static subscribeToStocks(callback: (stocks: MobileStock[]) => void): () => void {
    if (!db) throw new Error('Database not initialized');

    const q = query(
      collection(db, 'stocks'),
      where('availableWeight', '>', 0),
      orderBy('availableWeight', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const stocks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MobileStock[];
      callback(stocks);
    });
  }

  // Check stock availability for order
  static async checkStockAvailability(
    product: string,
    company: string,
    grade: string,
    color: string,
    coating: string,
    temper: string,
    guardFilm: string,
    requiredWeight: number
  ): Promise<{ isAvailable: boolean; availableWeight: number; stockId?: string }> {
    if (!db) throw new Error('Database not initialized');

    try {
      const q = query(
        collection(db, 'stocks'),
        where('product', '==', product),
        where('company', '==', company),
        where('grade', '==', grade),
        where('color', '==', color),
        where('coating', '==', coating),
        where('temper', '==', temper),
        where('guardFilm', '==', guardFilm)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return { isAvailable: false, availableWeight: 0 };
      }
      
      const stock = snapshot.docs[0].data();
      const availableWeight = stock.availableWeight || 0;
      
      return {
        isAvailable: availableWeight >= requiredWeight,
        availableWeight,
        stockId: snapshot.docs[0].id
      };
    } catch (error) {
      console.error('Error checking stock availability:', error);
      throw error;
    }
  }
}
