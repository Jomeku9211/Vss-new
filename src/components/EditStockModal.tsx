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

interface EditStockModalProps {
  isOpen: boolean;
  initial: StockFormData;
  onClose: () => void;
  onSubmit: (data: StockFormData) => void;
}

export const EditStockModal = ({ isOpen, initial, onClose, onSubmit }: EditStockModalProps) => {
  const PRODUCT_OPTIONS = ['hr_sheet', 'hr_coil', 'cr_sheet', 'cr_coil', 'gp_coil', 'color_coil', 'gc_sheet', 'gc_coil', 'profile_sheet', 'gp_sheet', 'cp_sheet', 'cp_coil'];
  const PRODUCT_DISPLAY_NAMES: Record<string, string> = {
    'hr_sheet': 'HR SHEET',
    'hr_coil': 'HR COIL',
    'cr_sheet': 'CR SHEET',
    'cr_coil': 'CR COIL',
    'gp_coil': 'GP COIL',
    'color_coil': 'COLOR COIL',
    'gc_sheet': 'GC SHEET',
    'gc_coil': 'GC COIL',
    'profile_sheet': 'PROFILE SHEET',
    'gp_sheet': 'GP SHEET',
    'cp_sheet': 'CP SHEET',
    'cp_coil': 'CP COIL',
  };
  const COMPANY_OPTIONS = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'];
  const ALL_GRADES = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'];
  const GRADE_OPTIONS_BY_PRODUCT: Record<string, string[]> = {
    'hr_sheet': ALL_GRADES,
    'hr_coil': ALL_GRADES,
    'cr_sheet': ALL_GRADES,
    'cr_coil': ALL_GRADES,
    'gp_coil': ALL_GRADES,
    'color_coil': ALL_GRADES,
    'gc_sheet': ALL_GRADES,
    'gc_coil': ALL_GRADES,
    'profile_sheet': ALL_GRADES,
    'gp_sheet': ALL_GRADES,
    'cp_sheet': ALL_GRADES,
    'cp_coil': ALL_GRADES,
  };
  const TOP_COLOR_OPTIONS = ['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'];
  const COATING_OPTIONS = ['70', '80', '90', '100', '120', '150', '180'];
  const TEMPER_OPTIONS = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'];
  const GUARD_FILM_OPTIONS = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'];

  const [formData, setFormData] = useState<StockFormData>(initial);
  const [error, setError] = useState<string | null>(null);
  const [animation, setAnimation] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initial);
      setTimeout(() => setAnimation(true), 50);
    } else {
      setAnimation(false);
    }
  }, [isOpen, initial]);

  const gradeOptions = useMemo(() => GRADE_OPTIONS_BY_PRODUCT[formData.product] || [], [formData.product]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'product') {
      const nextGrades = GRADE_OPTIONS_BY_PRODUCT[value] || [];
      // Only reset grade if current grade is not valid for the new product
      const shouldResetGrade = !nextGrades.includes(formData.grade);
      setFormData({ 
        ...formData, 
        product: value, 
        grade: shouldResetGrade ? (nextGrades[0] || '') : formData.grade 
      });
      return;
    }
    setFormData({ ...formData, [name]: value } as any);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const required = ['product','company','grade','color','coating','temper','thickness','width','length','guardFilm','weight'] as const;
    for (const f of required) if (!String(formData[f]).trim()) { setError('All fields are required.'); return; }
    const toPositive = (v: string) => parseFloat(v);
    const nums = [formData.thickness, formData.width, formData.length, formData.weight].map(toPositive);
    if (nums.some(v => isNaN(v) || v <= 0)) { setError('Numeric fields must be positive numbers.'); return; }
    if (!PRODUCT_OPTIONS.includes(formData.product) || !COMPANY_OPTIONS.includes(formData.company)) { setError('Invalid selection.'); return; }
    if (!gradeOptions.includes(formData.grade)) { setError('Invalid grade for selected product.'); return; }
    if (!TOP_COLOR_OPTIONS.includes(formData.color) || !COATING_OPTIONS.includes(formData.coating) || !TEMPER_OPTIONS.includes(formData.temper) || !GUARD_FILM_OPTIONS.includes(formData.guardFilm)) { setError('Invalid selection.'); return; }
    setAnimation(false);
    setTimeout(() => { setError(null); onSubmit(formData); onClose(); }, 200);
  };

  const handleClose = () => { setAnimation(false); setTimeout(onClose, 200); };

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="edit-stock-title" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-opacity duration-300">
      <div className={`bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transition-all duration-300 transform ${animation ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <div className="flex items-center justify-between border-b border-neutral-gray/10 p-5 bg-primary/5">
          <h2 id="edit-stock-title" className="text-xl font-poppins font-semibold text-primary">Edit Stock</h2>
          <button onClick={handleClose} className="text-neutral-gray hover:text-primary transition-colors p-1 rounded-full hover:bg-neutral-gray/10 hover:rotate-90 duration-300">
            <XIcon size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          {error && <div className="md:col-span-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}
          {/* Selects mirror AddStockModal */}
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Product</label>
            <select name="product" required value={formData.product} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {PRODUCT_OPTIONS.map(opt => <option key={opt} value={opt}>{PRODUCT_DISPLAY_NAMES[opt] || opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Company</label>
            <select name="company" required value={formData.company} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {COMPANY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Grade</label>
            <select name="grade" required disabled={!formData.product} value={formData.grade} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40 disabled:opacity-60">
              {gradeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Top Color</label>
            <select name="color" required value={formData.color} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {TOP_COLOR_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Coating (GSM)</label>
            <select name="coating" required value={formData.coating} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {COATING_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Temper</label>
            <select name="temper" required value={formData.temper} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {TEMPER_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Thickness</label>
            <input type="number" inputMode="decimal" min="0.0001" step="0.0001" required name="thickness" value={formData.thickness} onChange={handleChange} placeholder="Thickness" className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Width</label>
            <input type="number" inputMode="decimal" min="0.0001" step="any" required name="width" value={formData.width} onChange={handleChange} placeholder="Width" className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Length</label>
            <input type="number" inputMode="decimal" min="0.0001" step="any" required name="length" value={formData.length} onChange={handleChange} placeholder="Length" className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Guard Film</label>
            <select name="guardFilm" required value={formData.guardFilm} onChange={handleChange} className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40">
              {GUARD_FILM_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray mb-1">Weight</label>
            <input type="number" inputMode="decimal" min="0.0001" step="any" required name="weight" value={formData.weight} onChange={handleChange} placeholder="Weight" className="w-full px-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all duration-200 hover:border-primary/40" />
          </div>
          <div className="md:col-span-2 flex justify-end mt-4">
            <button type="button" onClick={handleClose} className="px-4 py-2.5 rounded-lg border border-neutral-gray/20 text-neutral-gray hover:bg-neutral-gray/5 transition-all duration-200 mr-3">Cancel</button>
            <button type="submit" className="bg-primary text-white px-4 py-2.5 rounded-lg font-medium transition-all duration-300 hover:bg-primary/90">Update Stock</button>
          </div>
        </form>
      </div>
    </div>
  );
};
