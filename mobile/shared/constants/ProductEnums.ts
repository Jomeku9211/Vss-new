// Comprehensive enum system for all product attributes

// Product Types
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

// Company Types
export enum CompanyType {
  JSW = 'jsw',
  TATA = 'tata',
  SAIL = 'sail',
  ESSAR = 'essar',
  JSPL = 'jspl',
  VIZAG = 'vizag',
  BOKARO = 'bokaro',
  RINL = 'rinl'
}

// Grade Types
export enum GradeType {
  PRIME = 'prime',
  SECONDARY = 'secondary',
  DEFECTIVE = 'defective',
  SCRAP = 'scrap'
}

// Color Types
export enum ColorType {
  BLUE = 'blue',
  RED = 'red',
  GREEN = 'green',
  YELLOW = 'yellow',
  WHITE = 'white',
  BLACK = 'black',
  GREY = 'grey',
  NATURAL = 'natural'
}

// Coating Types
export enum CoatingType {
  COATING_20 = '20',
  COATING_30 = '30',
  COATING_40 = '40',
  COATING_50 = '50',
  COATING_60 = '60',
  COATING_70 = '70',
  COATING_80 = '80',
  COATING_90 = '90',
  COATING_100 = '100'
}

// Temper Types
export enum TemperType {
  FULL_HARD = 'full_hard',
  HALF_HARD = 'half_hard',
  QUARTER_HARD = 'quarter_hard',
  SOFT = 'soft',
  ANNEALED = 'annealed'
}

// Guard Film Types
export enum GuardFilmType {
  WITH = 'with',
  WITHOUT = 'without'
}

// Thickness Types (in mm)
export enum ThicknessType {
  THICKNESS_0_5 = '0.5',
  THICKNESS_0_7 = '0.7',
  THICKNESS_1_0 = '1.0',
  THICKNESS_1_2 = '1.2',
  THICKNESS_1_5 = '1.5',
  THICKNESS_2_0 = '2.0',
  THICKNESS_2_5 = '2.5',
  THICKNESS_3_0 = '3.0',
  THICKNESS_4_0 = '4.0',
  THICKNESS_5_0 = '5.0'
}

// Database mapping for products (handles inconsistent naming)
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

// Database mapping for companies
export const COMPANY_DATABASE_MAPPING: Record<CompanyType, string> = {
  [CompanyType.JSW]: 'JSW',
  [CompanyType.TATA]: 'TATA',
  [CompanyType.SAIL]: 'SAIL',
  [CompanyType.ESSAR]: 'ESSAR',
  [CompanyType.JSPL]: 'JSPL',
  [CompanyType.VIZAG]: 'VIZAG',
  [CompanyType.BOKARO]: 'BOKARO',
  [CompanyType.RINL]: 'RINL'
};

// Database mapping for grades
export const GRADE_DATABASE_MAPPING: Record<GradeType, string> = {
  [GradeType.PRIME]: 'PRIME',
  [GradeType.SECONDARY]: 'SECONDARY',
  [GradeType.DEFECTIVE]: 'DEFECTIVE',
  [GradeType.SCRAP]: 'SCRAP'
};

// Database mapping for colors
export const COLOR_DATABASE_MAPPING: Record<ColorType, string> = {
  [ColorType.BLUE]: 'BLUE',
  [ColorType.RED]: 'RED',
  [ColorType.GREEN]: 'GREEN',
  [ColorType.YELLOW]: 'YELLOW',
  [ColorType.WHITE]: 'WHITE',
  [ColorType.BLACK]: 'BLACK',
  [ColorType.GREY]: 'GREY',
  [ColorType.NATURAL]: 'NATURAL'
};

// Database mapping for coatings
export const COATING_DATABASE_MAPPING: Record<CoatingType, string> = {
  [CoatingType.COATING_20]: '20',
  [CoatingType.COATING_30]: '30',
  [CoatingType.COATING_40]: '40',
  [CoatingType.COATING_50]: '50',
  [CoatingType.COATING_60]: '60',
  [CoatingType.COATING_70]: '70',
  [CoatingType.COATING_80]: '80',
  [CoatingType.COATING_90]: '90',
  [CoatingType.COATING_100]: '100'
};

// Database mapping for tempers
export const TEMPER_DATABASE_MAPPING: Record<TemperType, string> = {
  [TemperType.FULL_HARD]: 'FULL HARD',
  [TemperType.HALF_HARD]: 'HALF HARD',
  [TemperType.QUARTER_HARD]: 'QUARTER HARD',
  [TemperType.SOFT]: 'SOFT',
  [TemperType.ANNEALED]: 'ANNEALED'
};

// Database mapping for guard films
export const GUARD_FILM_DATABASE_MAPPING: Record<GuardFilmType, string> = {
  [GuardFilmType.WITH]: 'WITH',
  [GuardFilmType.WITHOUT]: 'WITHOUT'
};

// Database mapping for thicknesses
export const THICKNESS_DATABASE_MAPPING: Record<ThicknessType, string> = {
  [ThicknessType.THICKNESS_0_5]: '0.5',
  [ThicknessType.THICKNESS_0_7]: '0.7',
  [ThicknessType.THICKNESS_1_0]: '1.0',
  [ThicknessType.THICKNESS_1_2]: '1.2',
  [ThicknessType.THICKNESS_1_5]: '1.5',
  [ThicknessType.THICKNESS_2_0]: '2.0',
  [ThicknessType.THICKNESS_2_5]: '2.5',
  [ThicknessType.THICKNESS_3_0]: '3.0',
  [ThicknessType.THICKNESS_4_0]: '4.0',
  [ThicknessType.THICKNESS_5_0]: '5.0'
};

// Display names for mobile app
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

export const COMPANY_DISPLAY_NAMES: Record<CompanyType, string> = {
  [CompanyType.JSW]: 'JSW',
  [CompanyType.TATA]: 'TATA',
  [CompanyType.SAIL]: 'SAIL',
  [CompanyType.ESSAR]: 'ESSAR',
  [CompanyType.JSPL]: 'JSPL',
  [CompanyType.VIZAG]: 'VIZAG',
  [CompanyType.BOKARO]: 'BOKARO',
  [CompanyType.RINL]: 'RINL'
};

export const GRADE_DISPLAY_NAMES: Record<GradeType, string> = {
  [GradeType.PRIME]: 'Prime',
  [GradeType.SECONDARY]: 'Secondary',
  [GradeType.DEFECTIVE]: 'Defective',
  [GradeType.SCRAP]: 'Scrap'
};

export const COLOR_DISPLAY_NAMES: Record<ColorType, string> = {
  [ColorType.BLUE]: 'Blue',
  [ColorType.RED]: 'Red',
  [ColorType.GREEN]: 'Green',
  [ColorType.YELLOW]: 'Yellow',
  [ColorType.WHITE]: 'White',
  [ColorType.BLACK]: 'Black',
  [ColorType.GREY]: 'Grey',
  [ColorType.NATURAL]: 'Natural'
};

export const COATING_DISPLAY_NAMES: Record<CoatingType, string> = {
  [CoatingType.COATING_20]: '20',
  [CoatingType.COATING_30]: '30',
  [CoatingType.COATING_40]: '40',
  [CoatingType.COATING_50]: '50',
  [CoatingType.COATING_60]: '60',
  [CoatingType.COATING_70]: '70',
  [CoatingType.COATING_80]: '80',
  [CoatingType.COATING_90]: '90',
  [CoatingType.COATING_100]: '100'
};

export const TEMPER_DISPLAY_NAMES: Record<TemperType, string> = {
  [TemperType.FULL_HARD]: 'Full Hard',
  [TemperType.HALF_HARD]: 'Half Hard',
  [TemperType.QUARTER_HARD]: 'Quarter Hard',
  [TemperType.SOFT]: 'Soft',
  [TemperType.ANNEALED]: 'Annealed'
};

export const GUARD_FILM_DISPLAY_NAMES: Record<GuardFilmType, string> = {
  [GuardFilmType.WITH]: 'With',
  [GuardFilmType.WITHOUT]: 'Without'
};

export const THICKNESS_DISPLAY_NAMES: Record<ThicknessType, string> = {
  [ThicknessType.THICKNESS_0_5]: '0.5 mm',
  [ThicknessType.THICKNESS_0_7]: '0.7 mm',
  [ThicknessType.THICKNESS_1_0]: '1.0 mm',
  [ThicknessType.THICKNESS_1_2]: '1.2 mm',
  [ThicknessType.THICKNESS_1_5]: '1.5 mm',
  [ThicknessType.THICKNESS_2_0]: '2.0 mm',
  [ThicknessType.THICKNESS_2_5]: '2.5 mm',
  [ThicknessType.THICKNESS_3_0]: '3.0 mm',
  [ThicknessType.THICKNESS_4_0]: '4.0 mm',
  [ThicknessType.THICKNESS_5_0]: '5.0 mm'
};

// Helper functions
export function getDatabaseProductName(mobileAppId: string): string {
  const productType = mobileAppId as ProductType;
  return PRODUCT_DATABASE_MAPPING[productType] || mobileAppId;
}

export function getDatabaseCompanyName(mobileAppId: string): string {
  const companyType = mobileAppId as CompanyType;
  return COMPANY_DATABASE_MAPPING[companyType] || mobileAppId;
}

export function getDatabaseGradeName(mobileAppId: string): string {
  const gradeType = mobileAppId as GradeType;
  return GRADE_DATABASE_MAPPING[gradeType] || mobileAppId;
}

export function getDatabaseColorName(mobileAppId: string): string {
  const colorType = mobileAppId as ColorType;
  return COLOR_DATABASE_MAPPING[colorType] || mobileAppId;
}

export function getDatabaseCoatingName(mobileAppId: string): string {
  const coatingType = mobileAppId as CoatingType;
  return COATING_DATABASE_MAPPING[coatingType] || mobileAppId;
}

export function getDatabaseTemperName(mobileAppId: string): string {
  const temperType = mobileAppId as TemperType;
  return TEMPER_DATABASE_MAPPING[temperType] || mobileAppId;
}

export function getDatabaseGuardFilmName(mobileAppId: string): string {
  const guardFilmType = mobileAppId as GuardFilmType;
  return GUARD_FILM_DATABASE_MAPPING[guardFilmType] || mobileAppId;
}

export function getDatabaseThicknessName(mobileAppId: string): string {
  const thicknessType = mobileAppId as ThicknessType;
  return THICKNESS_DATABASE_MAPPING[thicknessType] || mobileAppId;
}

// Display name helpers
export function getDisplayProductName(mobileAppId: string): string {
  const productType = mobileAppId as ProductType;
  return PRODUCT_DISPLAY_NAMES[productType] || mobileAppId;
}

export function getDisplayCompanyName(mobileAppId: string): string {
  const companyType = mobileAppId as CompanyType;
  return COMPANY_DISPLAY_NAMES[companyType] || mobileAppId;
}

export function getDisplayGradeName(mobileAppId: string): string {
  const gradeType = mobileAppId as GradeType;
  return GRADE_DISPLAY_NAMES[gradeType] || mobileAppId;
}

export function getDisplayColorName(mobileAppId: string): string {
  const colorType = mobileAppId as ColorType;
  return COLOR_DISPLAY_NAMES[colorType] || mobileAppId;
}

export function getDisplayCoatingName(mobileAppId: string): string {
  const coatingType = mobileAppId as CoatingType;
  return COATING_DISPLAY_NAMES[coatingType] || mobileAppId;
}

export function getDisplayTemperName(mobileAppId: string): string {
  const temperType = mobileAppId as TemperType;
  return TEMPER_DISPLAY_NAMES[temperType] || mobileAppId;
}

export function getDisplayGuardFilmName(mobileAppId: string): string {
  const guardFilmType = mobileAppId as GuardFilmType;
  return GUARD_FILM_DISPLAY_NAMES[guardFilmType] || mobileAppId;
}

export function getDisplayThicknessName(mobileAppId: string): string {
  const thicknessType = mobileAppId as ThicknessType;
  return THICKNESS_DISPLAY_NAMES[thicknessType] || mobileAppId;
}

// Comprehensive mapping function for all attributes
export function mapToDatabaseValues(attributes: {
  product?: string;
  company?: string;
  grade?: string;
  color?: string;
  coating?: string;
  temper?: string;
  guardFilm?: string;
  thickness?: string;
}): {
  product?: string;
  company?: string;
  grade?: string;
  color?: string;
  coating?: string;
  temper?: string;
  guardFilm?: string;
  thickness?: string;
} {
  return {
    product: attributes.product ? getDatabaseProductName(attributes.product) : undefined,
    company: attributes.company ? getDatabaseCompanyName(attributes.company) : undefined,
    grade: attributes.grade ? getDatabaseGradeName(attributes.grade) : undefined,
    color: attributes.color ? getDatabaseColorName(attributes.color) : undefined,
    coating: attributes.coating ? getDatabaseCoatingName(attributes.coating) : undefined,
    temper: attributes.temper ? getDatabaseTemperName(attributes.temper) : undefined,
    guardFilm: attributes.guardFilm ? getDatabaseGuardFilmName(attributes.guardFilm) : undefined,
    thickness: attributes.thickness ? getDatabaseThicknessName(attributes.thickness) : undefined,
  };
}
