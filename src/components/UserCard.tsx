import { useEffect, useState } from 'react';
import { MoreVerticalIcon, PencilIcon, TrashIcon, PhoneIcon, CalendarIcon, ClockIcon, ShieldIcon } from 'lucide-react';
type User = {
  id: number | string;
  username: string;
  name: string;
  avatar: string;
  role: string;
  phoneNo: string;
  tenure: string;
  joiningDate: string; // DD/MM/YYYY
  status: 'active' | 'away' | 'inactive' | string;
  lastActive: string;
};

type Props = {
  user: User;
  onDelete: (id: User['id']) => void;
  isAnimated: boolean;
  animationDelay?: number;
  isNew?: boolean;
};

export const UserCard = ({
  user,
  onDelete,
  isAnimated,
  animationDelay = 0,
  isNew = false
}: Props) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, animationDelay);
    return () => clearTimeout(timer);
  }, [animationDelay]);
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-state-success text-white';
      case 'away':
        return 'bg-state-warning text-white';
      case 'inactive':
        return 'bg-neutral-gray text-white';
      default:
        return 'bg-neutral-light text-neutral-gray';
    }
  };
  const formatDate = (dateString: string) => {
    // Convert from DD/MM/YYYY to more readable format
    const [day, month, year] = dateString.split('/');
    const date = new Date(`${year}-${month}-${day}`);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };
  return <div className={`bg-white rounded-xl shadow-card overflow-hidden transition-all duration-500 transform
        ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}
        ${isAnimated && isNew ? 'scale-105 shadow-elevated ring-2 ring-accent-green' : ''}
        ${isAnimated && !isNew ? 'scale-95 opacity-50' : ''}
        ${hovered ? 'shadow-elevated translate-y-[-4px]' : ''}
      `} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="relative">
        {/* Header Background */}
        <div className={`h-24 bg-gradient-to-r from-primary to-primary-light transition-all duration-300
            ${hovered ? 'h-28' : ''}`} />
        {/* User Avatar */}
        <div className="absolute left-4 bottom-0 transform translate-y-1/2">
          <div className={`relative w-16 h-16 rounded-full border-4 border-white overflow-hidden transition-all duration-300
              ${hovered ? 'w-20 h-20 shadow-lg' : ''}`}>
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${getStatusStyles(user.status)}`} />
          </div>
        </div>
        {/* Action Menu */}
        <div className="absolute top-3 right-3">
          <button aria-label="More actions" onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-all duration-200">
            <MoreVerticalIcon size={16} />
          </button>
          {menuOpen && <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-elevated border border-neutral-gray/10 z-10 overflow-hidden animate-in fade-in-20 slide-in-from-top-5">
              <button className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-neutral-light transition-colors">
                <PencilIcon size={14} className="text-neutral-gray" />
                <span>Edit</span>
              </button>
              <button aria-label="Delete" onClick={() => {
            setMenuOpen(false);
            onDelete(user.id);
          }} className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-state-error/10 text-state-error transition-colors">
                <TrashIcon size={14} />
                <span>Delete</span>
              </button>
            </div>}
        </div>
      </div>
      {/* User Info */}
      <div className="pt-10 px-4 pb-4">
        <div className="mb-3">
          <h3 className="font-poppins font-semibold text-lg text-primary leading-tight transition-all duration-300 hover:text-primary-light">
            {user.name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-mono text-neutral-gray">
              {user.username}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusStyles(user.status)}`}>
              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center text-primary">
              <ShieldIcon size={14} />
            </div>
            <div>
              <span className="text-xs text-neutral-gray font-medium uppercase tracking-wide">
                Role
              </span>
              <p className="font-medium text-primary">{user.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center text-primary">
              <PhoneIcon size={14} />
            </div>
            <div>
              <span className="text-xs text-neutral-gray font-medium uppercase tracking-wide">
                Phone
              </span>
              <p className="font-medium text-primary">{user.phoneNo || '—'}</p>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-neutral-gray/10 grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs text-neutral-gray mb-1">
              <CalendarIcon size={12} />
              <span>Joined</span>
            </div>
            <p className="text-sm font-medium text-primary">
              {formatDate(user.joiningDate)}
            </p>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs text-neutral-gray mb-1">
              <ClockIcon size={12} />
              <span>Last Active</span>
            </div>
            <p className="text-sm font-medium text-primary">
              {user.lastActive}
            </p>
          </div>
        </div>
      </div>
    </div>;
};