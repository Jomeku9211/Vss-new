import { useEffect, useMemo, useState } from 'react';
import { XIcon } from 'lucide-react';
type StockFormData = {
  product: string;
  company: string;
  grade: string;
  color: string;
  coating: string;
  temper: string;
  thickness: string;
  width: string;
  length: string;
  guardFilm: string;
  weight: string;
};

interface AddStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: StockFormData) => void;
}

export const AddStockModal = ({
  isOpen,
  onClose,
  onSubmit
}: AddStockModalProps) => {
  // Enumerated options
  const PRODUCT_OPTIONS = ['GPC', 'GPS', 'Acce', 'GC Coil', 'HR', 'CR', 'Color Coil', 'Profile Sheet', 'GP Coil', 'CP Sheet', 'GC Sheet', 'HR Sheet', 'HR Coil', 'CR Sheet', 'CR Coil'];
  const COMPANY_OPTIONS = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'];
  const ALL_GRADES = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'];
  const GRADE_OPTIONS_BY_PRODUCT: Record<string, string[]> = {
    'GPC': ALL_GRADES,
    'GPS': ALL_GRADES,
    'Acce': ALL_GRADES,
    'GC Coil': ALL_GRADES,
    'HR': ALL_GRADES,
    'CR': ALL_GRADES,
    'Color Coil': ALL_GRADES,
    'Profile Sheet': ALL_GRADES,
    'GP Coil': ALL_GRADES,
    'CP Sheet': ALL_GRADES,
    'GC Sheet': ALL_GRADES,
    'HR Sheet': ALL_GRADES,
    'HR Coil': ALL_GRADES,
    'CR Sheet': ALL_GRADES,
    'CR Coil': ALL_GRADES,
  };
  const TOP_COLOR_OPTIONS = ['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'];
  const COATING_OPTIONS = ['70', '80', '90', '100', '120', '150', '180'];
  const TEMPER_OPTIONS = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'];
  const GUARD_FILM_OPTIONS = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'];

  const [formData, setFormData] = useState<StockFormData>({
  product: 'GPC',
  company: 'JSW',
  grade: 'PRIME',
  color: 'BLUE',
  coating: '70',
  temper: 'FULL HARD',
    thickness: '',
    width: '',
    length: '',
  guardFilm: 'WITHOUT',
    weight: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [animation, setAnimation] = useState(false);
  useEffect(() => {
    if (isOpen) {
      // Start animation after modal is shown
      setTimeout(() => {
        setAnimation(true);
      }, 50);
    } else {
      setAnimation(false);
    }
  }, [isOpen]);
  const gradeOptions = useMemo(() => {
    return GRADE_OPTIONS_BY_PRODUCT[formData.product] || [];
  }, [formData.product]);
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const {
      name,
      value
    } = e.target;
    // When product changes, reset grade to the first valid option for the new product
    if (name === 'product') {
      const nextGrades = GRADE_OPTIONS_BY_PRODUCT[value] || [];
      setFormData({
        ...formData,
        product: value,
        grade: nextGrades[0] || ''
      });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validate required fields and positive numbers
    const requiredFields = ['product', 'company', 'grade', 'color', 'coating', 'temper', 'thickness', 'width', 'length', 'guardFilm', 'weight'] as const;
    for (const f of requiredFields) {
      if (!String(formData[f]).trim()) {
        setError('All fields are required.');
        return;
      }
    }
    const toPositive = (v: string) => parseFloat(v);
    const nums = [
      { k: 'thickness', v: toPositive(formData.thickness) },
      { k: 'width', v: toPositive(formData.width) },
      { k: 'length', v: toPositive(formData.length) },
      { k: 'weight', v: toPositive(formData.weight) },
    ];
    // Allow weight to be positive or negative (for corrections). Other numeric fields must be > 0.
    const invalidNonWeight = nums
      .filter(n => n.k !== 'weight')
      .some(n => isNaN(n.v) || n.v <= 0);
    const weightVal = toPositive(formData.weight);
    if (invalidNonWeight || isNaN(weightVal) || weightVal === 0) {
      setError('Thickness, Width, Length must be > 0. Weight must be a non-zero number (can be negative for corrections).');
      return;
    }
    if (!PRODUCT_OPTIONS.includes(formData.product) || !COMPANY_OPTIONS.includes(formData.company)) {
      setError('Invalid selection.');
      return;
    }
  if (!gradeOptions.includes(formData.grade)) {
      setError('Invalid grade for selected product.');
      return;
    }
  if (!TOP_COLOR_OPTIONS.includes(formData.color) || !COATING_OPTIONS.includes(formData.coating) || !TEMPER_OPTIONS.includes(formData.temper) || !GUARD_FILM_OPTIONS.includes(formData.guardFilm)) {
      setError('Invalid selection.');
      return;
    }
    // Add animation before closing
    setAnimation(false);
    setTimeout(() => {
      setError(null);
      onSubmit(formData);
      onClose();
    }, 300);
  };
  const handleClose = () => {
    setAnimation(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };
  if (!isOpen) return null;
  // Color preview for color selection
  const ColorPreview = ({
    color
  }: { color: string }) => {
    const colorMap = {
      Blue: 'bg-blue-600',
      Red: 'bg-red-600',
      White: 'bg-gray-200',
      Grey: 'bg-gray-500',
      Green: 'bg-green-600',
      'Bare (GP)': 'bg-zinc-300'
    };
    const cls = (colorMap as Record<string, string>)[color] || 'bg-gray-200';
    return color ? <div className={`w-6 h-6 rounded-full ${cls} ml-2 transition-all duration-300 hover:scale-110`}></div> : null;
  };
  return <div role="dialog" aria-modal="true" aria-labelledby="add-stock-title" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-opacity duration-300">
      <div className={`bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transition-all duration-300 transform 
          ${animation ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <div className="flex items-center justify-between border-b border-neutral-gray/10 p-5 bg-primary/5">
          <h2 id="add-stock-title" className="text-xl font-poppins font-semibold text-primary">
            Create Stock
          </h2>
          <button onClick={handleClose} className="text-neutral-gray hover:text-primary transition-colors p-1 rounded-full hover:bg-neutral-gray/10 hover:rotate-90 duration-300">
            <XIcon size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          {error && (
            <div className="md:col-span-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </div>
          )}
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Product
            </label>
            <select name="product" required value={formData.product} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {PRODUCT_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Company
            </label>
            <select name="company" required value={formData.company} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {COMPANY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Grade
            </label>
            <select name="grade" required disabled={!formData.product} value={formData.grade} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40 disabled:opacity-60">
              {gradeOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Top Color
            </label>
            <div className="flex items-center">
              <select name="color" required value={formData.color} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
                {TOP_COLOR_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <ColorPreview color={formData.color} />
            </div>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Coating (GSM)
            </label>
            <select name="coating" required value={formData.coating} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {COATING_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Temper
            </label>
            <select name="temper" required value={formData.temper} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {TEMPER_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Thickness
            </label>
            <div className="flex">
              <input type="number" inputMode="decimal" min="0.0001" step="0.0001" required name="thickness" value={formData.thickness} onChange={handleChange} placeholder="Thickness" className="flex-1 px-3 py-2.5 rounded-l-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
              <span className="bg-neutral-gray/10 text-neutral-gray px-3 py-2.5 rounded-r-lg border border-l-0 border-neutral-gray/20">
                mm
              </span>
            </div>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Width
            </label>
            <div className="flex">
              <input type="number" inputMode="numeric" min="1" step="1" required name="width" value={formData.width} onChange={handleChange} placeholder="Width (mm, integer)" className="flex-1 px-3 py-2.5 rounded-l-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
              <span className="bg-neutral-gray/10 text-neutral-gray px-3 py-2.5 rounded-r-lg border border-l-0 border-neutral-gray/20">
                mm
              </span>
            </div>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Length
            </label>
            <div className="flex">
              <input type="number" inputMode="numeric" min="1" step="1" required name="length" value={formData.length} onChange={handleChange} placeholder="Length (mm, integer)" className="flex-1 px-3 py-2.5 rounded-l-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
              <span className="bg-neutral-gray/10 text-neutral-gray px-3 py-2.5 rounded-r-lg border border-l-0 border-neutral-gray/20">
                m
              </span>
            </div>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Guard Film
            </label>
            <select name="guardFilm" required value={formData.guardFilm} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {GUARD_FILM_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="transition-all duration-300 hover:shadow-md p-3 rounded-lg">
            <label className="block text-sm font-medium text-neutral-gray mb-1">
              Weight
            </label>
            <div className="flex">
              <input type="number" inputMode="decimal" step="any" required name="weight" value={formData.weight} onChange={handleChange} placeholder="Weight (can be negative for corrections)" className="flex-1 px-3 py-2.5 rounded-l-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
              <span className="bg-neutral-gray/10 text-neutral-gray px-3 py-2.5 rounded-r-lg border border-l-0 border-neutral-gray/20">
                kg
              </span>
            </div>
          </div>
          <div className="md:col-span-2 flex justify-end mt-4">
            <button type="button" onClick={handleClose} className="px-4 py-2.5 rounded-lg border border-neutral-gray/20 text-neutral-gray hover:bg-neutral-gray/5 transition-all duration-200 hover:scale-105 mr-3">
              Cancel
            </button>
            <button type="submit" className="bg-accent-green text-white px-4 py-2.5 rounded-lg font-medium transition-all duration-300 hover:bg-accent-green/90 hover:shadow-md hover:scale-105 active:translate-y-0.5">
              Create Stock
            </button>
          </div>
        </form>
      </div>
    </div>;
};