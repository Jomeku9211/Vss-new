import { db } from './firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export interface StockItem {
  id: string;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string; // Database field name
  thickness: number;
  width: number;
  length: number;
  totalWeight: number; // Total weight in inventory
  availableWeight: number; // Available weight for new orders
  holdWeight: number; // Weight reserved for placed orders
  pricePerKg: number;
  batchNo?: string;
  entriesCount?: number;
}

export interface ProductSpecs {
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  guardFilm: string;
  thickness: number;
  width: number;
  length: number;
  weight: number;
}

// Product fallback mapping based on VSS-backend logic
const PRODUCT_FALLBACKS: Record<string, string[]> = {
  'GP Sheet': ['GP Coil'],
  'Profile Sheet': ['Color Coil'],
  'GC Sheet': ['GC Coil'],
  'HR Sheet': ['HR Coil'],
  'CR Sheet': ['CR Coil']
};

// Normalize product names/aliases used across UI and historical data
function normalizeProductName(input: string): string {
  const s = String(input || '').trim().toUpperCase();
  // Common aliases/abbreviations seen in data
  if (s === 'GPC' || s === 'GP COIL') return 'GP Coil';
  if (s === 'GPS' || s === 'GP SHEET') return 'GP Sheet';
  if (s === 'GCC' || s === 'GC COIL' || s === 'CG COIL' || s === 'CGC') return 'GC Coil';
  if (s === 'GCS' || s === 'GC SHEET' || s === 'CG SHEET') return 'GC Sheet';
  if (s === 'HR COIL' || s === 'HRC') return 'HR Coil';
  if (s === 'HR SHEET' || s === 'HRS') return 'HR Sheet';
  if (s === 'CR COIL' || s === 'CRC') return 'CR Coil';
  if (s === 'CR SHEET' || s === 'CRS') return 'CR Sheet';
  if (s === 'COLOR COIL' || s === 'CC') return 'Color Coil';
  if (s === 'CP COIL') return 'CP Coil';
  if (s === 'CP SHEET') return 'CP Sheet';
  if (s === 'PROFILE SHEET' || s === 'PROFILE') return 'Profile Sheet';
  // Title case fallback for other values
  return s
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export class StockService {
  /**
   * Check stock availability for a product with fallback logic
   */
  static async checkStockAvailability(specs: ProductSpecs): Promise<{
    isAvailable: boolean;
    stockItem?: StockItem;
    fallbackUsed?: boolean;
    message: string;
  }> {
    try {
      // First, try to find exact match
      let stockItem = await this.findStockItem(specs);
      
      if (stockItem && stockItem.availableWeight >= specs.weight) {
        return {
          isAvailable: true,
          stockItem,
          fallbackUsed: false,
          message: 'Stock available'
        };
      }

      // If exact match not found or insufficient weight, try fallbacks
      const fallbacks = PRODUCT_FALLBACKS[specs.product] || [];
      
      for (const fallbackProduct of fallbacks) {
        const fallbackSpecs = { ...specs, product: fallbackProduct };
        const fallbackStock = await this.findStockItem(fallbackSpecs);
        
        if (fallbackStock && fallbackStock.availableWeight >= specs.weight) {
          return {
            isAvailable: true,
            stockItem: fallbackStock,
            fallbackUsed: true,
            message: `${specs.product} not available, using ${fallbackProduct} instead`
          };
        }
      }

      return {
        isAvailable: false,
        message: 'Stock not available'
      };
    } catch (error) {
      console.error('Error checking stock availability:', error);
      return {
        isAvailable: false,
        message: 'Error checking stock availability'
      };
    }
  }

  /**
   * Check if stock exists for a product category and details (without dimensions)
   * Used in ProductSelectionStep to check basic availability
   */
  static async checkProductCategoryAvailability(product: string, company: string, grade: string, color: string, coating: string, temper: string, guardFilm: string): Promise<{
    isAvailable: boolean;
    message: string;
    availableVariants?: number;
  }> {
    try {
      const stocksRef = collection(db, 'stocks');
      const productNorm = normalizeProductName(product);
      const q = query(
        stocksRef,
        where('product', '==', productNorm),
        where('company', '==', company),
        where('grade', '==', grade),
        where('color', '==', color),
        where('coating', '==', coating),
        where('temper', '==', temper),
        where('guardFilm', '==', guardFilm)
      );

      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        // Try fallbacks
        const fallbacks = PRODUCT_FALLBACKS[productNorm] || [];
        
        for (const fallbackProduct of fallbacks) {
          const fallbackQ = query(
            stocksRef,
            where('product', '==', fallbackProduct),
            where('company', '==', company),
            where('grade', '==', grade),
            where('color', '==', color),
            where('coating', '==', coating),
            where('temper', '==', temper),
            where('guardFilm', '==', guardFilm)
          );
          
          const fallbackSnapshot = await getDocs(fallbackQ);
          if (!fallbackSnapshot.empty) {
            return {
              isAvailable: true,
              message: `${product} not available, but ${fallbackProduct} is available`,
              availableVariants: fallbackSnapshot.size
            };
          }
        }
        
        return {
          isAvailable: false,
          message: 'No stock available for this product combination'
        };
      }

      return {
        isAvailable: true,
        message: 'Stock available for this product combination',
        availableVariants: snapshot.size
      };
    } catch (error) {
      console.error('Error checking product category availability:', error);
      return {
        isAvailable: false,
        message: 'Error checking stock availability'
      };
    }
  }

  /**
   * Check stock availability for product configuration with flexible dimension matching
   * Used in ProductCombinationCard to check if stock is available for the product combination
   * without requiring exact dimension matches
   */
  static async checkProductConfigurationAvailability(
    product: string,
    company: string,
    grade: string,
    color: string,
    coating: string,
    temper: string,
    guardFilm: string,
    thicknessMm: number,
    widthMm: number,
    requiredWeight: number
  ): Promise<{
    isAvailable: boolean;
    message: string;
    availableStock?: StockItem;
    totalAvailableWeight?: number;
  }> {
    try {
      const stocksRef = collection(db, 'stocks');
      const productNorm = normalizeProductName(product);
      const q = query(
        stocksRef,
        where('product', '==', productNorm),
        where('company', '==', company),
        where('grade', '==', grade),
        where('color', '==', color),
        where('coating', '==', coating),
        where('temper', '==', temper),
        where('guardFilm', '==', guardFilm),
        where('thickness', '==', thicknessMm),
        where('width', '==', widthMm)
      );

      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        // Try fallbacks
        const fallbacks = PRODUCT_FALLBACKS[productNorm] || [];
        
        for (const fallbackProduct of fallbacks) {
          const fallbackQ = query(
            stocksRef,
            where('product', '==', fallbackProduct),
            where('company', '==', company),
            where('grade', '==', grade),
            where('color', '==', color),
            where('coating', '==', coating),
            where('temper', '==', temper),
            where('guardFilm', '==', guardFilm),
            where('thickness', '==', thicknessMm),
            where('width', '==', widthMm)
          );
          
          const fallbackSnapshot = await getDocs(fallbackQ);
          if (!fallbackSnapshot.empty) {
            // Calculate total available weight from all matching stocks
            let totalAvailableWeight = 0;
            let bestStock: StockItem | null = null;
            
            fallbackSnapshot.docs.forEach(doc => {
              const stockData = { id: doc.id, ...doc.data() } as StockItem;
              totalAvailableWeight += stockData.availableWeight || stockData.totalWeight || stockData.weight || 0;
              if (!bestStock || (stockData.availableWeight || stockData.totalWeight || stockData.weight || 0) > (bestStock.availableWeight || bestStock.totalWeight || bestStock.weight || 0)) {
                bestStock = stockData;
              }
            });
            
            if (totalAvailableWeight >= requiredWeight) {
              return {
                isAvailable: true,
                message: `${product} not available, but ${fallbackProduct} is available (${totalAvailableWeight.toFixed(0)}kg available)`,
                availableStock: bestStock!,
                totalAvailableWeight: totalAvailableWeight
              };
            }
          }
        }
        
        return {
          isAvailable: false,
          message: 'No stock available for this product combination'
        };
      }

      // Calculate total available weight from all matching stocks
      let totalAvailableWeight = 0;
      let bestStock: StockItem | null = null;
      
      snapshot.docs.forEach(doc => {
        const stockData = { id: doc.id, ...doc.data() } as StockItem;
        totalAvailableWeight += stockData.availableWeight || stockData.totalWeight || stockData.weight || 0;
        if (!bestStock || (stockData.availableWeight || stockData.totalWeight || stockData.weight || 0) > (bestStock.availableWeight || bestStock.totalWeight || bestStock.weight || 0)) {
          bestStock = stockData;
        }
      });
      
      if (totalAvailableWeight >= requiredWeight) {
        return {
          isAvailable: true,
          message: `Stock available (${totalAvailableWeight.toFixed(0)}kg available)`,
          availableStock: bestStock!,
          totalAvailableWeight: totalAvailableWeight
        };
      } else {
        return {
          isAvailable: false,
          message: `Insufficient stock (${totalAvailableWeight.toFixed(0)}kg available, ${requiredWeight.toFixed(0)}kg required)`
        };
      }
    } catch (error) {
      console.error('Error checking product configuration availability:', error);
      return {
        isAvailable: false,
        message: 'Error checking stock availability'
      };
    }
  }

  /**
   * Find stock item based on specifications
   */
  private static async findStockItem(specs: ProductSpecs): Promise<StockItem | null> {
    try {
      const stocksRef = collection(db, 'stocks');
      const q = query(
        stocksRef,
        where('product', '==', specs.product),
        where('company', '==', specs.company),
        where('grade', '==', specs.grade),
        where('color', '==', specs.color),
        where('coating', '==', specs.coating),
        where('temper', '==', specs.temper),
        where('guardFilm', '==', specs.guardFilm),
        where('thickness', '==', specs.thickness),
        where('width', '==', specs.width),
        limit(1)
      );

      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const stockData = {
        id: doc.id,
        ...doc.data()
      } as StockItem;
      return stockData;
    } catch (error) {
      console.error('Error finding stock item:', error);
      return null;
    }
  }

  /**
   * Check availability for multiple products
   */
  static async checkMultipleProducts(products: ProductSpecs[]): Promise<{
    allAvailable: boolean;
    results: Array<{
      product: string;
      isAvailable: boolean;
      stockItem?: StockItem;
      fallbackUsed?: boolean;
      message: string;
    }>;
  }> {
    const results = await Promise.all(
      products.map(async (product) => {
        const result = await this.checkStockAvailability(product);
        return {
          product: product.product,
          ...result
        };
      })
    );

    const allAvailable = results.every(result => result.isAvailable);

    return {
      allAvailable,
      results
    };
  }

  /**
   * Calculate total weight for a product
   */
  static calculateWeight(thickness: number, width: number, length: number, pieces: number): number {
    // Steel density is approximately 7.85 g/cm³
    // Formula: thickness * width * length * density * pieces
    // Convert mm to cm for calculation
    const thicknessCm = thickness / 10;
    const widthCm = width / 10;
    const lengthCm = length / 10;
    
    return thicknessCm * widthCm * lengthCm * 7.85 * pieces;
  }

  /**
   * Calculate total amount including GST
   */
  static calculateAmount(weight: number, rate: number, includeGST: boolean = false): number {
    const baseAmount = weight * rate;
    return includeGST ? baseAmount : baseAmount * 1.18; // 18% GST
  }

  /**
   * Calculate price for a product based on weight and rate
   */
  static calculateProductPrice(weight: number, pricePerKg: number, includeGST: boolean = true): number {
    const basePrice = weight * pricePerKg;
    return includeGST ? basePrice * 1.18 : basePrice; // 18% GST
  }

  /**
   * Get price per kg for a product from stock
   */
  static async getProductPrice(specs: ProductSpecs): Promise<number> {
    try {
      const stockItem = await this.findStockItem(specs);
      return stockItem?.pricePerKg || 0;
    } catch (error) {
      console.error('Error getting product price:', error);
      return 0;
    }
  }

  /**
   * Reserve weight for an order (move from available to hold)
   */
  static async reserveWeightForOrder(stockId: string, weight: number): Promise<boolean> {
    try {
      const { doc, updateDoc, getDoc } = await import('firebase/firestore');
      const stockRef = doc(db, 'stocks', stockId);
      const stockSnap = await getDoc(stockRef);
      
      if (!stockSnap.exists()) {
        throw new Error('Stock not found');
      }
      
      const stockData = stockSnap.data() as StockItem;
      
      if (stockData.availableWeight < weight) {
        throw new Error('Insufficient available weight');
      }
      
      await updateDoc(stockRef, {
        availableWeight: stockData.availableWeight - weight,
        holdWeight: (stockData.holdWeight || 0) + weight
      });
      
      return true;
    } catch (error) {
      console.error('Error reserving weight for order:', error);
      return false;
    }
  }

  /**
   * Release hold weight back to available (for cancelled orders)
   */
  static async releaseHoldWeight(stockId: string, weight: number): Promise<boolean> {
    try {
      const { doc, updateDoc, getDoc } = await import('firebase/firestore');
      const stockRef = doc(db, 'stocks', stockId);
      const stockSnap = await getDoc(stockRef);
      
      if (!stockSnap.exists()) {
        throw new Error('Stock not found');
      }
      
      const stockData = stockSnap.data() as StockItem;
      
      await updateDoc(stockRef, {
        availableWeight: stockData.availableWeight + weight,
        holdWeight: Math.max(0, (stockData.holdWeight || 0) - weight)
      });
      
      return true;
    } catch (error) {
      console.error('Error releasing hold weight:', error);
      return false;
    }
  }

  /**
   * Dispatch order - move from hold to actual deduction from total weight
   */
  static async dispatchOrder(stockId: string, orderedWeight: number, actualWeight: number): Promise<boolean> {
    try {
      const { doc, updateDoc, getDoc } = await import('firebase/firestore');
      const stockRef = doc(db, 'stocks', stockId);
      const stockSnap = await getDoc(stockRef);
      
      if (!stockSnap.exists()) {
        throw new Error('Stock not found');
      }
      
      const stockData = stockSnap.data() as StockItem;
      
      // Release the hold weight
      const newHoldWeight = Math.max(0, (stockData.holdWeight || 0) - orderedWeight);
      
      // Deduct actual weight from total weight
      const newTotalWeight = Math.max(0, stockData.totalWeight - actualWeight);
      const newAvailableWeight = Math.max(0, newTotalWeight - newHoldWeight);
      
      await updateDoc(stockRef, {
        totalWeight: newTotalWeight,
        availableWeight: newAvailableWeight,
        holdWeight: newHoldWeight
      });
      
      return true;
    } catch (error) {
      console.error('Error dispatching order:', error);
      return false;
    }
  }

  /**
   * Get stock summary with weight breakdown
   */
  static async getStockSummary(stockId: string): Promise<{
    totalWeight: number;
    availableWeight: number;
    holdWeight: number;
    utilizationPercentage: number;
  } | null> {
    try {
      const { doc, getDoc } = await import('firebase/firestore');
      const stockRef = doc(db, 'stocks', stockId);
      const stockSnap = await getDoc(stockRef);
      
      if (!stockSnap.exists()) {
        return null;
      }
      
      const stockData = stockSnap.data() as StockItem;
      const totalWeight = stockData.totalWeight || 0;
      const availableWeight = stockData.availableWeight || 0;
      const holdWeight = stockData.holdWeight || 0;
      const utilizationPercentage = totalWeight > 0 ? ((totalWeight - availableWeight) / totalWeight) * 100 : 0;
      
      return {
        totalWeight,
        availableWeight,
        holdWeight,
        utilizationPercentage
      };
    } catch (error) {
      console.error('Error getting stock summary:', error);
      return null;
    }
  }
}
