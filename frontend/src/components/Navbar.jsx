import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Bell, Check, Trash2, Info, AlertTriangle, CheckCircle, Clock, X, ChevronRight, Menu, Shield, RefreshCw, Key, Settings, FileText, MessageSquare } from 'react-feather';

/* ── Notification type helpers ─────────────────────────────── */
const typeIcon = (type) => {
  switch (type) {
    case 'success': return <CheckCircle size={18} className="text-emerald-500 shrink-0" />;
    case 'warning': return <AlertTriangle size={18} className="text-amber-500 shrink-0" />;
    case 'danger':  return <AlertTriangle size={18} className="text-red-500 shrink-0" />;
    default:        return <Info size={18} className="text-indigo-500 shrink-0" />;
  }
};

const typeBorder = (type) => {
  switch (type) {
    case 'success': return 'border-l-4 border-emerald-400';
    case 'warning': return 'border-l-4 border-amber-400';
    case 'danger':  return 'border-l-4 border-red-400';
    default:        return 'border-l-4 border-indigo-400';
  }
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false); // 'admin' | 'user' | 'notif' | false

  /* ── Notification state ───────────────────────────── */
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const isUser = user && user.role !== 'admin';

  const fetchNotifications = useCallback(async () => {
    if (!isUser) return;
    setNotifLoading(true);
    try {
      const { data } = await api.get('/auth/notifications');
      setNotifications(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Notification fetch error', e);
    } finally {
      setNotifLoading(false);
    }
  }, [isUser]);

  useEffect(() => {
    if (isUser) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchNotifications, isUser]);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = async (id) => {
    setNotifications(prev => prev.map(n => (n.id === id || n._id === id) ? { ...n, read: true } : n));
    try { await api.post('/auth/notifications', { action: 'mark_read', id }); } catch (_) {}
  };

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try { await api.post('/auth/notifications', { action: 'mark_all_read' }); } catch (_) {}
  };

  const deleteNotif = async (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id && n._id !== id));
    try { await api.post('/auth/notifications', { action: 'delete', id }); } catch (_) {}
  };

  const clearAllNotifications = async () => {
    if (window.confirm('Clear all notifications?')) {
      setNotifications([]);
      try { await api.post('/auth/notifications', { action: 'clear_all' }); } catch (_) {}
    }
  };

  const navLinks = user
    ? [
        { label: 'Home',             path: '/home' },
        { label: 'About',            path: '/about' },
        { label: 'API Docs',         path: '/api-docs' },
        { label: 'Customer Service', path: '/customer-service' },
        { label: 'Support',          path: '/support' },
      ]
    : [
        { label: 'Home',  path: '/home' },
        { label: 'About', path: '/about' },
        { label: 'Customer Service', path: '/customer-service' },
      ];

  const adminLinks = user?.role === 'admin'
    ? [
        { label: 'Admin Dashboard', path: '/admin-dashboard', icon: '🛡️' },
        { label: 'Users',           path: '/admin/users',     icon: '👥' },
        { label: 'Settings',        path: '/settings',        icon: '⚙️' },
      ]
    : [];

  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : 'U';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-soft border-b border-light-100'
          : 'bg-white/80 backdrop-blur-md border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <button onClick={() => navigate(user ? '/home' : '/')} className="flex items-center gap-2.5 group focus:outline-none">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-black text-slate-900 tracking-tighter hidden sm:block">
                GATE<span className="text-indigo-600">WAY</span>
              </span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <NavLink key={link.path} to={link.path} className={({ isActive }) => `px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  isActive ? 'bg-primary/8 text-primary font-black' : 'text-text-secondary hover:text-primary hover:bg-primary/5'
                }`}>
                  {link.label}
                </NavLink>
              ))}

              {adminLinks.length > 0 && (
                <div className="relative">
                  <button onClick={() => setDropdownOpen(dropdownOpen === 'admin' ? false : 'admin')} className={`px-4 py-2 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${
                    dropdownOpen === 'admin' ? 'bg-indigo-600 text-white shadow-lg' : 'text-text-secondary hover:text-primary hover:bg-indigo-50'
                  }`}>
                    <Shield size={16} />
                    Admin
                  </button>
                  {dropdownOpen === 'admin' && (
                    <div className="absolute top-full left-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-light-100 py-2 z-50">
                      {adminLinks.map((link) => (
                        <button key={link.path} onClick={() => { navigate(link.path); setDropdownOpen(false); }} className="w-full text-left px-5 py-3 text-sm font-bold text-text-primary hover:bg-indigo-50 hover:text-primary transition-all flex items-center gap-3">
                          <span className="text-xl">{link.icon}</span>
                          {link.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  {isUser && (
                    <div className="relative">
                      <button onClick={() => { setDropdownOpen(dropdownOpen === 'notif' ? false : 'notif'); if (dropdownOpen !== 'notif') fetchNotifications(); }} className={`relative p-2.5 rounded-xl transition shadow-sm ${
                        dropdownOpen === 'notif' ? 'bg-primary text-white shadow-lg' : 'bg-light-50 text-text-muted hover:text-primary hover:bg-light-100'
                      }`}>
                        <Bell size={18} />
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </button>

                      {dropdownOpen === 'notif' && (
                        <div className="absolute top-full right-0 mt-3 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-light-100 overflow-hidden z-50">
                          <div className="px-6 py-5 border-b border-light-100 flex items-center justify-between bg-light-50/50">
                            <h3 className="font-black text-text-primary">Notifications</h3>
                            <div className="flex gap-3">
                              {notifications.length > 0 && <button onClick={markAllRead} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Mark all read</button>}
                              <button onClick={() => setDropdownOpen(false)} className="p-1 hover:bg-light-100 rounded-lg"><X size={16} /></button>
                            </div>
                          </div>
                          <div className="max-h-[400px] overflow-y-auto divide-y divide-light-50">
                            {notifLoading && notifications.length === 0 ? (
                              <div className="p-10 text-center"><RefreshCw size={24} className="animate-spin text-primary/30 mx-auto" /></div>
                            ) : notifications.length === 0 ? (
                              <div className="p-12 text-center">
                                <div className="w-16 h-16 bg-light-100 rounded-full flex items-center justify-center mx-auto mb-4 text-text-muted opacity-30"><Bell size={24} /></div>
                                <p className="text-sm font-bold text-text-muted italic">All caught up!</p>
                              </div>
                            ) : (
                              notifications.map(n => (
                                <div key={n.id || n._id} className={`p-5 group relative transition-all ${n.read ? 'opacity-60' : 'bg-indigo-50/20'} ${typeBorder(n.type)}`}>
                                  <div className="flex gap-4">
                                    <div className="mt-1">{typeIcon(n.type)}</div>
                                    <div className="flex-1 min-w-0">
                                      <p className={`text-sm font-black leading-tight ${n.read ? 'text-text-secondary' : 'text-text-primary'}`}>{n.title}</p>
                                      <p className="text-xs text-text-secondary mt-1.5 font-medium leading-relaxed">{n.message}</p>
                                      <div className="flex items-center gap-4 mt-3">
                                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1"><Clock size={10} /> {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}</span>
                                        {!n.read && <button onClick={() => markRead(n.id || n._id)} className="text-[10px] font-black text-primary hover:underline uppercase tracking-tighter">Mark read</button>}
                                      </div>
                                    </div>
                                    <button onClick={() => deleteNotif(n.id || n._id)} className="p-1.5 text-text-muted hover:text-red-500 transition opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                          {notifications.length > 0 && (
                            <div className="p-4 border-t border-light-100 bg-light-50/10 text-center">
                              <button onClick={clearAllNotifications} className="text-xs font-black text-text-muted hover:text-red-500 uppercase tracking-tighter transition">Clear everything</button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="relative">
                    <button onClick={() => setDropdownOpen(dropdownOpen === 'user' ? false : 'user')} className={`flex items-center gap-2 p-1.5 rounded-2xl transition ${dropdownOpen === 'user' ? 'bg-light-100' : 'hover:bg-light-50'}`}>
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-primary flex items-center justify-center text-white text-xs font-black shadow-soft">
                        {initials}
                      </div>
                      <div className="hidden sm:block text-left px-1">
                        <p className="text-xs font-black text-text-primary leading-tight">{user?.username}</p>
                        <p className="text-[10px] font-bold text-text-muted leading-tight uppercase tracking-widest">{user?.role || 'member'}</p>
                      </div>
                      <ChevronRight size={14} className={`text-text-muted transition-transform duration-200 ${dropdownOpen === 'user' ? 'rotate-90 text-primary' : ''}`} />
                    </button>
                    {dropdownOpen === 'user' && (
                      <div className="absolute top-full right-0 mt-3 w-64 bg-white rounded-3xl shadow-2xl border border-light-100 py-3 z-50 overflow-hidden">
                        <div className="px-6 py-4 border-b border-light-100 mb-2 bg-light-50/30">
                          <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Signed in as</p>
                          <p className="text-sm font-bold text-text-primary truncate">{user?.email}</p>
                        </div>
                        {[
                          { label: 'Dashboard', path: user?.role === 'admin' ? '/admin-dashboard' : '/user-dashboard', icon: <FileText size={16} /> },
                          { label: 'Account Settings', path: '/account-settings', icon: <Settings size={16} /> },
                          { label: 'My Requests', path: '/my-requests', icon: <MessageSquare size={16} /> },
                          { label: 'API Keys', path: '/api-keys', icon: <Key size={16} /> },
                        ].map(item => (
                          <button key={item.path} onClick={() => { navigate(item.path); setDropdownOpen(false); }} className="w-full text-left px-6 py-3 text-sm font-bold text-text-primary hover:bg-indigo-50 hover:text-primary transition-all flex items-center gap-3">
                            <span className="text-text-muted">{item.icon}</span>
                            {item.label}
                          </button>
                        ))}
                        <div className="border-t border-light-100 mt-2 pt-2">
                          <button onClick={() => { logout(); setDropdownOpen(false); }} className="w-full text-left px-6 py-3 text-sm font-black text-red-500 hover:bg-red-50 transition-all flex items-center gap-3">
                            <X size={16} /> Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1">
                  <button onClick={() => navigate('/login')} className="px-5 py-2.5 text-sm font-bold text-text-secondary hover:text-primary transition">Sign In</button>
                  <button onClick={() => navigate('/register')} className="px-6 py-2.5 text-sm font-black text-white bg-primary rounded-xl shadow-button hover:shadow-lg hover:-translate-y-0.5 transition-all">Get Started</button>
                </div>
              )}

              <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2.5 bg-light-50 rounded-xl text-text-secondary transition ml-1">
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-light-100 bg-white animate-slide-up shadow-2xl">
            <div className="px-4 py-8 space-y-2">
              {navLinks.map(link => (
                <button key={link.path} onClick={() => navigate(link.path)} className={`w-full text-left px-6 py-4 rounded-2xl text-sm font-black transition-all ${
                  location.pathname === link.path ? 'bg-primary/8 text-primary' : 'text-text-primary hover:bg-light-50'
                }`}>
                  {link.label}
                </button>
              ))}
              {adminLinks.map(link => (
                <button key={link.path} onClick={() => navigate(link.path)} className="w-full text-left px-6 py-4 rounded-2xl text-sm font-black text-text-primary hover:bg-indigo-50 hover:text-primary transition flex items-center gap-3">
                  <span className="text-xl">{link.icon}</span>
                  {link.label}
                </button>
              ))}
              {user ? (
                <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full text-left px-6 py-4 rounded-2xl text-sm font-black text-red-500 hover:bg-red-50 transition mt-4">
                  Sign Out
                </button>
              ) : (
                <div className="pt-6 space-y-4">
                  <button onClick={() => navigate('/login')} className="w-full py-4 bg-light-100 rounded-2xl font-bold">Sign In</button>
                  <button onClick={() => navigate('/register')} className="w-full py-4 bg-primary text-white rounded-2xl font-black">Get Started</button>
                </div>
              )}
            </div>
          </div>
        )}

        {(dropdownOpen || mobileOpen) && <div className="fixed inset-0 z-40 bg-black/5" onClick={() => setDropdownOpen(false)} />}
      </nav>
      <div className="h-16" />
    </>
  );
};

export default Navbar;