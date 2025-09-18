/**
 * Utility functions for converting between different units
 * All dimensions are stored in mm in the database
 */

export interface DimensionInput {
  value: number;
  unit: 'mm' | 'ft';
  feet?: number;
  inches?: number;
}

export class UnitConverter {
  /**
   * Convert any unit to millimeters
   */
  static toMillimeters(input: DimensionInput): number {
    switch (input.unit) {
      case 'mm':
        return input.value;
      case 'ft':
        // If feet and inches are provided, use them; otherwise use the value as feet
        if (input.feet !== undefined && input.inches !== undefined) {
          const totalFeet = input.feet + (input.inches / 12);
          return totalFeet * 304.8; // 1 foot = 304.8 mm
        }
        return input.value * 304.8; // 1 foot = 304.8 mm
      default:
        return input.value;
    }
  }

  /**
   * Convert millimeters to feet and inches for display
   */
  static fromMillimeters(mm: number): { feet: number; inches: number } {
    const totalFeet = mm / 304.8;
    const feet = Math.floor(totalFeet);
    const inches = Math.round((totalFeet - feet) * 12 * 100) / 100; // Round to 2 decimal places
    return { feet, inches };
  }

  /**
   * Convert millimeters to feet for display
   */
  static mmToFeet(mm: number): number {
    return mm / 304.8;
  }

  /**
   * Convert feet to millimeters
   */
  static feetToMm(feet: number): number {
    return feet * 304.8;
  }

  /**
   * Convert inches to millimeters
   */
  static inchesToMm(inches: number): number {
    return inches * 25.4;
  }

  /**
   * Convert feet and inches to millimeters
   */
  static feetInchesToMm(feet: number, inches: number): number {
    return (feet * 304.8) + (inches * 25.4);
  }

  /**
   * Format dimension for display
   */
  static formatDimension(mm: number, unit: 'mm' | 'ft' = 'mm'): string {
    if (unit === 'mm') {
      return `${mm.toFixed(2)} mm`;
    } else {
      const { feet, inches } = this.fromMillimeters(mm);
      if (inches === 0) {
        return `${feet} ft`;
      } else {
        return `${feet} ft ${inches.toFixed(2)} in`;
      }
    }
  }

  /**
   * Parse dimension input from form
   */
  static parseDimensionInput(
    value: string,
    unit: 'mm' | 'ft',
    feet?: string,
    inches?: string
  ): number {
    const numValue = parseFloat(value) || 0;
    
    if (unit === 'ft' && feet !== undefined && inches !== undefined) {
      const numFeet = parseFloat(feet) || 0;
      const numInches = parseFloat(inches) || 0;
      return this.feetInchesToMm(numFeet, numInches);
    } else if (unit === 'ft') {
      return this.feetToMm(numValue);
    } else {
      return numValue; // Already in mm
    }
  }
}
