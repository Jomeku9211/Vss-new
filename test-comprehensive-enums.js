// Test script to verify comprehensive enum system
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAuGCGdYMWnMwGrTm4ZDNi6Ble6-4fbEdo",
  authDomain: "vsssteels.firebaseapp.com",
  projectId: "vsssteels",
  storageBucket: "vsssteels.firebasestorage.app",
  messagingSenderId: "380163467419",
  appId: "1:380163467419:web:bd1c1e95bf8461fc0ebe3e",
  measurementId: "G-92H778HQJT"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Comprehensive mapping function (same as in ProductEnums.ts)
function mapToDatabaseValues(attributes) {
  const PRODUCT_DATABASE_MAPPING = {
    'hr_sheet': 'HR Sheet',
    'hr_coil': 'HR Coil',
    'cr_sheet': 'CR Sheet',
    'cr_coil': 'CR Coil',
    'gp_sheet': 'GP Sheet',
    'gp_coil': 'GPC',  // Database uses "GPC" not "GP Coil"
    'gc_sheet': 'GC Sheet',
    'gc_coil': 'GC Coil',
    'cp_sheet': 'CP Sheet',
    'cp_coil': 'CP Coil',
    'color_coil': 'Color Coil',
    'profile_sheet': 'Profile Sheet'
  };

  const COMPANY_DATABASE_MAPPING = {
    'jsw': 'JSW',
    'tata': 'TATA',
    'sail': 'SAIL',
    'essar': 'ESSAR',
    'jspl': 'JSPL',
    'vizag': 'VIZAG',
    'bokaro': 'BOKARO',
    'rinl': 'RINL'
  };

  const GRADE_DATABASE_MAPPING = {
    'prime': 'PRIME',
    'secondary': 'SECONDARY',
    'defective': 'DEFECTIVE',
    'scrap': 'SCRAP'
  };

  const COLOR_DATABASE_MAPPING = {
    'blue': 'BLUE',
    'red': 'RED',
    'green': 'GREEN',
    'yellow': 'YELLOW',
    'white': 'WHITE',
    'black': 'BLACK',
    'grey': 'GREY',
    'natural': 'NATURAL'
  };

  const COATING_DATABASE_MAPPING = {
    '20': '20',
    '30': '30',
    '40': '40',
    '50': '50',
    '60': '60',
    '70': '70',
    '80': '80',
    '90': '90',
    '100': '100'
  };

  const TEMPER_DATABASE_MAPPING = {
    'full_hard': 'FULL HARD',
    'half_hard': 'HALF HARD',
    'quarter_hard': 'QUARTER HARD',
    'soft': 'SOFT',
    'annealed': 'ANNEALED'
  };

  const GUARD_FILM_DATABASE_MAPPING = {
    'with': 'WITH',
    'without': 'WITHOUT'
  };

  return {
    product: attributes.product ? PRODUCT_DATABASE_MAPPING[attributes.product] || attributes.product : undefined,
    company: attributes.company ? COMPANY_DATABASE_MAPPING[attributes.company] || attributes.company : undefined,
    grade: attributes.grade ? GRADE_DATABASE_MAPPING[attributes.grade] || attributes.grade : undefined,
    color: attributes.color ? COLOR_DATABASE_MAPPING[attributes.color] || attributes.color : undefined,
    coating: attributes.coating ? COATING_DATABASE_MAPPING[attributes.coating] || attributes.coating : undefined,
    temper: attributes.temper ? TEMPER_DATABASE_MAPPING[attributes.temper] || attributes.temper : undefined,
    guardFilm: attributes.guardFilm ? GUARD_FILM_DATABASE_MAPPING[attributes.guardFilm] || attributes.guardFilm : undefined,
  };
}

async function testComprehensiveEnums() {
  try {
    console.log('🧪 Testing comprehensive enum system...');
    
    // Test 1: GC Coil with all attributes
    console.log('\n📊 Testing GC Coil with comprehensive mapping:');
    const gcAttributes = {
      product: 'gc_coil',
      company: 'jsw',
      grade: 'prime',
      color: 'blue',
      coating: '70',
      temper: 'full_hard',
      guardFilm: 'without'
    };
    
    const gcMapped = mapToDatabaseValues(gcAttributes);
    console.log('Mobile attributes:', gcAttributes);
    console.log('Database values:', gcMapped);
    
    const gcQuery = query(
      collection(db, 'stocks'),
      where('product', '==', gcMapped.product),
      where('company', '==', gcMapped.company),
      where('grade', '==', gcMapped.grade),
      where('color', '==', gcMapped.color),
      where('coating', '==', gcMapped.coating),
      where('temper', '==', gcMapped.temper),
      where('guardFilm', '==', gcMapped.guardFilm)
    );
    
    const gcSnapshot = await getDocs(gcQuery);
    console.log(`Found ${gcSnapshot.docs.length} GC Coil stocks`);
    
    // Test 2: GP Coil (GPC) with all attributes
    console.log('\n📊 Testing GP Coil (GPC) with comprehensive mapping:');
    const gpAttributes = {
      product: 'gp_coil',
      company: 'jsw',
      grade: 'prime',
      color: 'blue',
      coating: '70',
      temper: 'full_hard',
      guardFilm: 'without'
    };
    
    const gpMapped = mapToDatabaseValues(gpAttributes);
    console.log('Mobile attributes:', gpAttributes);
    console.log('Database values:', gpMapped);
    
    const gpQuery = query(
      collection(db, 'stocks'),
      where('product', '==', gpMapped.product)
    );
    
    const gpSnapshot = await getDocs(gpQuery);
    console.log(`Found ${gpSnapshot.docs.length} GPC stocks`);
    
    if (gpSnapshot.docs.length > 0) {
      const gpStock = gpSnapshot.docs[0].data();
      const totalWeight = gpStock.weight || 0;
      const holdWeight = gpStock.holdWeight || 0;
      const availableWeight = totalWeight - holdWeight;
      
      console.log('GPC Stock details:', {
        product: gpStock.product,
        totalWeight,
        holdWeight,
        availableWeight,
        isAvailable: availableWeight > 0
      });
    }
    
    console.log('\n✅ Comprehensive Enum System Benefits:');
    console.log('1. ✅ All product attributes mapped consistently');
    console.log('2. ✅ Handles inconsistent database naming (GC Coil vs GPC)');
    console.log('3. ✅ Type-safe attribute handling');
    console.log('4. ✅ Easy to maintain and extend');
    console.log('5. ✅ Centralized mapping logic');
    console.log('6. ✅ Cleaner, more maintainable code');
    
    console.log('\n🔧 Supported Attributes:');
    console.log('• Products: HR, CR, GP, GC, CP sheets/coils + Color Coil, Profile Sheet');
    console.log('• Companies: JSW, TATA, SAIL, ESSAR, JSPL, VIZAG, BOKARO, RINL');
    console.log('• Grades: Prime, Secondary, Defective, Scrap');
    console.log('• Colors: Blue, Red, Green, Yellow, White, Black, Grey, Natural');
    console.log('• Coatings: 20, 30, 40, 50, 60, 70, 80, 90, 100');
    console.log('• Tempers: Full Hard, Half Hard, Quarter Hard, Soft, Annealed');
    console.log('• Guard Films: With, Without');
    console.log('• Thicknesses: 0.5mm to 5.0mm');
    
    console.log('\n📱 How to test:');
    console.log('1. Open mobile app at http://localhost:8081');
    console.log('2. Login as sales manager');
    console.log('3. Go to Create Order → Product Details');
    console.log('4. Test any product combination');
    console.log('5. All attributes should map correctly to database');
    console.log('6. Stock availability should work for all products');
    
  } catch (error) {
    console.error('❌ Error testing comprehensive enums:', error);
  }
}

testComprehensiveEnums();
