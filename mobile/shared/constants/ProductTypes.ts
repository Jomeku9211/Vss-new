// Product types enum for consistent mapping between mobile app and database
export enum ProductType {
  // HR Products
  HR_SHEET = 'hr_sheet',
  HR_COIL = 'hr_coil',
  
  // CR Products  
  CR_SHEET = 'cr_sheet',
  CR_COIL = 'cr_coil',
  
  // GP Products
  GP_SHEET = 'gp_sheet',
  GP_COIL = 'gp_coil',
  
  // GC Products
  GC_SHEET = 'gc_sheet',
  GC_COIL = 'gc_coil',
  
  // CP Products
  CP_SHEET = 'cp_sheet',
  CP_COIL = 'cp_coil',
  
  // Other Products
  COLOR_COIL = 'color_coil',
  PROFILE_SHEET = 'profile_sheet'
}

// Database product names mapping
export const PRODUCT_DATABASE_MAPPING: Record<ProductType, string> = {
  [ProductType.HR_SHEET]: 'HR Sheet',
  [ProductType.HR_COIL]: 'HR Coil',
  [ProductType.CR_SHEET]: 'CR Sheet', 
  [ProductType.CR_COIL]: 'CR Coil',
  [ProductType.GP_SHEET]: 'GP Sheet',
  [ProductType.GP_COIL]: 'GPC',  // Database uses "GPC" not "GP Coil"
  [ProductType.GC_SHEET]: 'GC Sheet',
  [ProductType.GC_COIL]: 'GC Coil',
  [ProductType.CP_SHEET]: 'CP Sheet',
  [ProductType.CP_COIL]: 'CP Coil',
  [ProductType.COLOR_COIL]: 'Color Coil',
  [ProductType.PROFILE_SHEET]: 'Profile Sheet'
};

// Mobile app display names
export const PRODUCT_DISPLAY_NAMES: Record<ProductType, string> = {
  [ProductType.HR_SHEET]: 'HR Sheet',
  [ProductType.HR_COIL]: 'HR Coil',
  [ProductType.CR_SHEET]: 'CR Sheet',
  [ProductType.CR_COIL]: 'CR Coil', 
  [ProductType.GP_SHEET]: 'GP Sheet',
  [ProductType.GP_COIL]: 'GP Coil',  // Display as "GP Coil" in mobile app
  [ProductType.GC_SHEET]: 'GC Sheet',
  [ProductType.GC_COIL]: 'GC Coil',
  [ProductType.CP_SHEET]: 'CP Sheet',
  [ProductType.CP_COIL]: 'CP Coil',
  [ProductType.COLOR_COIL]: 'Color Coil',
  [ProductType.PROFILE_SHEET]: 'Profile Sheet'
};

// Helper function to get database name from mobile app ID
export function getDatabaseProductName(mobileAppId: string): string {
  const productType = mobileAppId as ProductType;
  return PRODUCT_DATABASE_MAPPING[productType] || mobileAppId;
}

// Helper function to get display name from mobile app ID  
export function getDisplayProductName(mobileAppId: string): string {
  const productType = mobileAppId as ProductType;
  return PRODUCT_DISPLAY_NAMES[productType] || mobileAppId;
}
