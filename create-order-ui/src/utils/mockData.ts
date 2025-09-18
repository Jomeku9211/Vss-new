export interface StockItem {
  id: number;
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: number;
  temper: string;
  guardFilm: string;
  thickness: number;
  width: number;
  length: number;
  weight: number;
}
export const mockStockData: StockItem[] = [{
  id: 1,
  product: 'GP Coil',
  company: 'JSW',
  grade: 'PRIME',
  color: 'Blue',
  coating: 100,
  temper: 'Soft',
  guardFilm: 'Without',
  thickness: 0.6,
  width: 1000,
  length: 2000,
  weight: 246
}, {
  id: 2,
  product: 'CR Coils',
  company: 'VSS Steels',
  grade: 'A',
  color: 'Silver',
  coating: 30,
  temper: 'Hard',
  guardFilm: 'NA',
  thickness: 1,
  width: 1000,
  length: 2000,
  weight: 133
}, {
  id: 3,
  product: 'CR Coils',
  company: 'VSS Steels',
  grade: 'A',
  color: 'Silver',
  coating: 30,
  temper: 'Hard',
  guardFilm: 'NA',
  thickness: 1,
  width: 1000,
  length: 2000,
  weight: 200
}, {
  id: 4,
  product: 'CR Coils',
  company: 'TATA',
  grade: 'A',
  color: 'Silver',
  coating: 30,
  temper: 'Hard',
  guardFilm: 'Skyline',
  thickness: 1,
  width: 1000,
  length: 2000,
  weight: 151
}, {
  id: 5,
  product: 'Sheet',
  company: 'AMNS',
  grade: '304',
  color: 'Red',
  coating: 60,
  temper: 'T2',
  guardFilm: 'Hindustan',
  thickness: 0.8,
  width: 1200,
  length: 2400,
  weight: 133
}, {
  id: 6,
  product: 'CR Coils',
  company: 'POSCO',
  grade: '430',
  color: 'Green',
  coating: 90,
  temper: 'T1',
  guardFilm: 'Asia',
  thickness: 0.6,
  width: 1000,
  length: 2000,
  weight: 200
}, {
  id: 7,
  product: 'Sheet',
  company: 'JSPL',
  grade: '180',
  color: 'White',
  coating: 120,
  temper: 'T3',
  guardFilm: 'Rangoli',
  thickness: 1.2,
  width: 1000,
  length: 2000,
  weight: 151
}];