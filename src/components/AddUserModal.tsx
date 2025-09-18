import { useEffect, useState } from 'react';
import { XIcon, UserIcon, PhoneIcon, ShieldIcon } from 'lucide-react';
type FormData = {
  name: string;
  username: string;
  phoneNo: string;
  role: string;
  password: string;
};

type AddUserModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => void;
};

export const AddUserModal = ({ isOpen, onClose, onSubmit }: AddUserModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    username: '',
    phoneNo: '',
  role: '',
  password: '',
    
  });
  const [animation, setAnimation] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [focusedField, setFocusedField] = useState<keyof FormData | null>(null);
  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        name: '',
        username: '',
        phoneNo: '',
  role: '',
  password: '',
        
      });
      setErrors({});
      // Start animation after modal is shown
      setTimeout(() => {
        setAnimation(true);
      }, 50);
    } else {
      setAnimation(false);
    }
  }, [isOpen]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error when typing
    if (errors[name as keyof FormData]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };
  const validateForm = () => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.role) newErrors.role = 'Role is required';
  if (!formData.password || formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Add animation before closing
      setAnimation(false);
      setTimeout(() => {
        onSubmit(formData);
        onClose();
      }, 300);
    }
  };
  const handleClose = () => {
    setAnimation(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };
  if (!isOpen) return null;
  return <div role="dialog" aria-label="Add New User" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm">
      <div className={`bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transition-all duration-300 transform 
          ${animation ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <div className="flex items-center justify-between border-b border-neutral-gray/10 p-5 bg-primary/5">
          <h2 className="text-xl font-poppins font-semibold text-primary flex items-center gap-2">
            <UserIcon className="text-accent-green" size={24} />
            <span>Add New User</span>
          </h2>
          <button onClick={handleClose} className="text-neutral-gray hover:text-primary transition-colors p-1 rounded-full hover:bg-neutral-gray/10 hover:rotate-90 duration-300">
            <XIcon size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`transition-all duration-300 rounded-lg ${focusedField === 'name' ? 'shadow-md bg-neutral-light/30' : ''}`}>
              <label className="block text-sm font-medium text-neutral-gray mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon size={16} className={`transition-colors ${focusedField === 'name' ? 'text-accent-green' : 'text-neutral-gray'}`} />
                </div>
                <input type="text" name="name" value={formData.name} onChange={handleChange} onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)} placeholder="John Doe" className={`w-full pl-10 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-200
                    ${errors.name ? 'border-state-error focus:ring-state-error/20' : 'border-neutral-gray/20 focus:ring-primary/20 hover:border-primary/40'}`} />
              </div>
              {errors.name && <p className="text-state-error text-xs mt-1 animate-in fade-in-50">
                  {errors.name}
                </p>}
            </div>
            <div className={`transition-all duration-300 rounded-lg ${focusedField === 'username' ? 'shadow-md bg-neutral-light/30' : ''}`}>
              <label className="block text-sm font-medium text-neutral-gray mb-1">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className={`text-sm font-mono transition-colors ${focusedField === 'username' ? 'text-accent-green' : 'text-neutral-gray'}`}>
                    /
                  </span>
                </div>
                <input type="text" name="username" value={formData.username} onChange={handleChange} onFocus={() => setFocusedField('username')} onBlur={() => setFocusedField(null)} placeholder="username" className={`w-full pl-8 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-200 font-mono
                    ${errors.username ? 'border-state-error focus:ring-state-error/20' : 'border-neutral-gray/20 focus:ring-primary/20 hover:border-primary/40'}`} />
              </div>
              {errors.username && <p className="text-state-error text-xs mt-1 animate-in fade-in-50">
                  {errors.username}
                </p>}
            </div>
            <div className={`transition-all duration-300 rounded-lg ${focusedField === 'phoneNo' ? 'shadow-md bg-neutral-light/30' : ''}`}>
              <label className="block text-sm font-medium text-neutral-gray mb-1">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PhoneIcon size={16} className={`transition-colors ${focusedField === 'phoneNo' ? 'text-accent-green' : 'text-neutral-gray'}`} />
                </div>
                <input type="tel" name="phoneNo" value={formData.phoneNo} onChange={handleChange} onFocus={() => setFocusedField('phoneNo')} onBlur={() => setFocusedField(null)} placeholder="+1 (555) 123-4567" className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-neutral-gray/20 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200 hover:border-primary/40" />
              </div>
            </div>
            <div className={`transition-all duration-300 rounded-lg ${focusedField === 'password' ? 'shadow-md bg-neutral-light/30' : ''}`}>
              <label className="block text-sm font-medium text-neutral-gray mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Minimum 6 characters"
                  className={`w-full px-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-200
                      ${errors.password ? 'border-state-error focus:ring-state-error/20' : 'border-neutral-gray/20 focus:ring-primary/20 hover:border-primary/40'}`}
                />
              </div>
              {errors.password && (
                <p className="text-state-error text-xs mt-1 animate-in fade-in-50">{errors.password}</p>
              )}
            
            </div>
            <div className={`transition-all duration-300 rounded-lg ${focusedField === 'role' ? 'shadow-md bg-neutral-light/30' : ''}`}>
              <label className="block text-sm font-medium text-neutral-gray mb-1">
                Role
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <ShieldIcon size={16} className={`transition-colors ${focusedField === 'role' ? 'text-accent-green' : 'text-neutral-gray'}`} />
                </div>
                <select name="role" value={formData.role} onChange={handleChange} onFocus={() => setFocusedField('role')} onBlur={() => setFocusedField(null)} className={`w-full pl-10 pr-3 py-2.5 rounded-lg border appearance-none bg-white focus:outline-none focus:ring-2 transition-all duration-200
                    ${errors.role ? 'border-state-error focus:ring-state-error/20' : 'border-neutral-gray/20 focus:ring-primary/20 hover:border-primary/40'}`}>
                  <option value="">Select Role</option>
                  <optgroup label="Web Portal Roles">
                    <option value="super_admin">Super Admin</option>
                    <option value="stock_manager">Stock Manager</option>
                  </optgroup>
                  <optgroup label="Mobile App Roles">
                    <option value="sales_manager">Sales Manager</option>
                    <option value="production_head">Production Head</option>
                    <option value="production_incharge">Production Incharge</option>
                    <option value="dispatch_manager">Dispatch Manager</option>
                  </optgroup>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-neutral-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {errors.role && <p className="text-state-error text-xs mt-1 animate-in fade-in-50">
                  {errors.role}
                </p>}
            </div>
          </div>
          <div className="flex justify-end mt-8 gap-3">
            <button type="button" onClick={handleClose} className="px-4 py-2.5 rounded-lg border border-neutral-gray/20 text-neutral-gray hover:bg-neutral-gray/5 transition-all duration-200 hover:scale-105 font-medium">
              Cancel
            </button>
            <button type="submit" className="bg-accent-green text-white px-5 py-2.5 rounded-lg font-medium transition-all duration-300 hover:bg-accent-green/90 hover:shadow-md hover:scale-105 active:translate-y-0.5 flex items-center gap-2">
              <UserIcon size={18} />
              <span>Create User</span>
            </button>
          </div>
        </form>
      </div>
    </div>;
};