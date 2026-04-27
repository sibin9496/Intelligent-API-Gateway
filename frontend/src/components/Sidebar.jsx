import { NavLink } from 'react-router-dom';
import { 
  Home, Key, FileText, BarChart2, Settings, Mail, 
  Users, Radio, MessageSquare, Activity, Shield 
} from 'react-feather';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Define sidebar items based on role
  const adminItems = [
    { to: '/admin-dashboard', icon: Home, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/api-keys', icon: Key, label: 'API Keys' },
    { to: '/logs', icon: Activity, label: 'System Logs' },
    { to: '/analytics', icon: BarChart2, label: 'Analytics' },
  ];

  const userItems = [
    { to: '/user-dashboard', icon: Home, label: 'Dashboard' },
    { to: '/api-keys', icon: Key, label: 'API Keys' },
    { to: '/api-docs', icon: FileText, label: 'Documentation' },
    { to: '/support', icon: Mail, label: 'Support' },
  ];

  const visibleNavItems = isAdmin ? adminItems : userItems;

  return (
    <aside className="w-64 bg-white shadow-soft flex flex-col pt-6 sticky top-16 h-[calc(100vh-4rem)] shrink-0 z-30">
      <div className="px-6 pb-6 font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-500 tracking-tighter">
        GATEWAY
      </div>
      
      <nav className="mt-2 flex-grow overflow-y-auto">
        <ul className="px-3 space-y-1">
          {visibleNavItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-bold text-sm ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 active:scale-95'
                  }`
                }
              >
                <Icon size={18} className="mr-3 shrink-0" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User info at bottom of sidebar */}
      <div className="p-4 border-t border-slate-50 mt-auto">
        <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-2xl">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-black text-xs shrink-0 shadow-lg shadow-indigo-200">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-black text-slate-900 truncate tracking-tight">{user?.username}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;