import { useState } from 'react';
import { PackageIcon, ShoppingCartIcon, UsersIcon, LogOutIcon, UserCheckIcon, BarChart3Icon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useUserRole } from '../lib/useUserRole';
export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { role } = useUserRole();
  const canSeeUsers = role === 'superadmin' || role === 'admin';
  const canSeeOrders = role === 'superadmin' || role === 'admin';
  const [loggingOut, setLoggingOut] = useState(false);
  async function doLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      if (auth) await signOut(auth);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Sign out failed', e);
    }
    try {
      navigate('/login', { replace: true });
    } catch {}
    // Hard fallback in case router state is stuck
    try { window.location.assign('/login'); } catch {}
    setLoggingOut(false);
  }
  return (
    <aside className="w-20 md:w-64 bg-primary text-white h-full flex flex-col transition-all duration-300">
      {/* Logo */}
      <div className="h-20 flex items-center justify-center md:justify-start md:px-6 border-b border-primary-light">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-all duration-300 hover:scale-110">
          <span className="font-poppins font-bold text-lg">SM</span>
        </div>
        <h1 className="ml-3 font-poppins font-bold text-xl hidden md:block animate-pulse-slow">
          StockMaster
        </h1>
      </div>
      {/* Navigation */}
      <nav className="flex-1 py-6">
        <ul className="space-y-2">
          <NavItem icon={<BarChart3Icon size={20} />} label="Dashboard" to="/dashboard" active={currentPath === '/dashboard'} />
          {canSeeOrders && (
            <>
              <NavItem icon={<ShoppingCartIcon size={20} />} label="Orders" to="/orders" active={currentPath === '/orders'} />
              <NavItem icon={<ShoppingCartIcon size={20} />} label="Place Order" to="/orders/new-multi" active={currentPath === '/orders/new-multi'} />
            </>
          )}
          <NavItem icon={<PackageIcon size={20} />} label="Stocks" to="/app" active={currentPath === '/app'} />
          {canSeeUsers && (
            <>
              <NavItem icon={<UsersIcon size={20} />} label="Users" to="/users" active={currentPath === '/users'} />
              <NavItem icon={<UserCheckIcon size={20} />} label="Clients" to="/clients" active={currentPath === '/clients'} />
            </>
          )}
        </ul>
      </nav>
      {/* Logout */}
      <div className="p-4 md:p-6 border-t border-primary-light">
        <button onClick={doLogout} disabled={loggingOut} className="flex items-center w-full justify-center md:justify-start text-white/80 hover:text-white transition-colors group disabled:opacity-60" aria-label="Logout">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center group-hover:bg-white/10 transition-all duration-300 group-hover:rotate-6">
            <LogOutIcon size={20} />
          </div>
          <span className="ml-3 hidden md:block">Logout</span>
        </button>
      </div>
    </aside>
  );
};
type NavItemProps = { icon: React.ReactNode; label: string; to: string; active?: boolean };
const NavItem = ({
  icon,
  label,
  to,
  active = false,
}: NavItemProps) => {
  const [isHovered, setIsHovered] = useState(false);
  return <li>
      <Link to={to} className={`flex items-center w-full justify-center md:justify-start p-2 md:px-6 md:py-3 transition-all duration-300
                   ${active ? 'text-white bg-primary-light md:bg-white/10 rounded-r-lg md:rounded-lg' : 'text-white/70 hover:text-white hover:bg-white/5'}`} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 
          ${active ? 'bg-accent-green text-white' : isHovered ? 'bg-white/10 scale-110' : ''}`}>
          {icon}
        </div>
        <span className={`ml-3 font-medium hidden md:block transition-all duration-300 ${active ? 'font-semibold' : ''} ${isHovered ? 'translate-x-1' : ''}`}>
          {label}
        </span>
        {active && <div className="h-8 w-1 bg-accent-green absolute right-0 rounded-l-full hidden md:block animate-pulse"></div>}
      </Link>
    </li>;
};