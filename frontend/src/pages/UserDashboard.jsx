import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ apiCallsToday: 0, totalApiCalls: 0, responseTime: 0 });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [requesting, setRequesting] = useState(false);

  const handleRequestKey = async () => {
    try {
      setRequesting(true);
      await api.post('/keys', {});
      alert("Request sent successfully! An admin will review it shortly.");
    } catch (err) {
      console.error("Request error:", err);
      alert(err.response?.data?.message || "Failed to request API key");
    } finally {
      setRequesting(false);
    }
  };

  const supportLinks = [
    { label: 'System Status', icon: '🟢', path: '/status' },
    { label: 'Security Guides', icon: '🛡️', path: '/security' },
    { label: 'Community Forum', icon: '💬', path: '/community' }
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/user/stats');
        setStats({
          apiCallsToday: res.data.totalRequests || 0,
          totalApiCalls:  res.data.totalRequests || 0,
          responseTime:   res.data.avgResponse   || 0,
        });
      } catch { /* silent */ } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const { data } = await api.get('/auth/notifications');
        setNotifications(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch { setNotifications([]); }
    };
    
    // Initial fetch
    fetchNotifs();
    
    // Real-time polling every 10 seconds
    const interval = setInterval(fetchNotifs, 10000);
    return () => clearInterval(interval);
  }, []);

  const statsOrder = [
    { label: "Today's Requests", val: stats.apiCallsToday, unit: '', color: 'text-indigo-600', icon: '📡' },
    { label: 'Avg Latency', val: stats.responseTime, unit: 'ms', color: 'text-emerald-600', icon: '⚡' },
    { label: 'Success Rate', val: 99.9, unit: '%', color: 'text-sky-600', icon: '✅' }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 font-jakarta pb-20">
      <div className="container mx-auto px-6 pt-12">
        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-reveal">
          <div>
            <p className="text-indigo-600 font-black uppercase tracking-widest text-xs mb-2">Workspace Overview</p>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Welcome, {user?.username}.</h1>
          </div>
          <div className="flex gap-3">
             <button 
               onClick={handleRequestKey} 
               disabled={requesting}
               className="btn-premium-outline whitespace-nowrap disabled:opacity-50"
             >
               {requesting ? 'Requesting...' : 'Request Key'}
             </button>
             <button onClick={() => navigate('/api-keys')} className="btn-premium-primary whitespace-nowrap">My Keys</button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {statsOrder.map((s, i) => (
            <div 
              key={s.label} 
              className="premium-card animate-reveal"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                 <span className="text-2xl">{s.icon}</span>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</span>
              </div>
              <div className="flex items-baseline gap-1">
                 <span className={`text-5xl font-black ${s.color} tracking-tighter`}>
                   {loading ? '...' : s.val}
                 </span>
                 <span className="text-slate-400 font-black text-lg">{s.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-reveal delay-300">
           {/* ── Recent Notifications ── */}
           <div className="lg:col-span-2 premium-card p-0 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                 <h3 className="text-xl font-black text-slate-900">Recent Activity</h3>
                 <button onClick={() => navigate('/notifications')} className="text-indigo-600 font-bold text-sm hover:underline">View All</button>
              </div>
              <div className="divide-y divide-slate-50">
                 {notifications.length > 0 ? (
                   notifications.map(n => (
                     <div key={n.id || n._id} className="px-8 py-6 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                        <div className="mt-1 w-2 h-2 rounded-full bg-indigo-500 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                        <div className="flex-1">
                           <p className="text-slate-900 font-black text-sm mb-1">{n.title}</p>
                           <p className="text-slate-500 font-medium text-sm leading-relaxed">{n.message}</p>
                        </div>
                        <span className="text-[10px] font-black text-slate-300 uppercase whitespace-nowrap">
                           {n.time || 'JUST NOW'}
                        </span>
                     </div>
                   ))
                 ) : (
                   <div className="p-12 text-center text-slate-400 font-bold">No recent notifications.</div>
                 )}
              </div>
           </div>

           {/* ── Quick Actions ── */}
           <div className="space-y-6">
              <div className="premium-card">
                 <h3 className="text-lg font-black text-slate-900 mb-4">Help Center</h3>
                 <div className="space-y-4">
                    {supportLinks.map(item => (
                      <button 
                         key={item.label} 
                         onClick={() => navigate(item.path)}
                         className="w-full px-4 py-3 bg-slate-50 rounded-xl flex items-center justify-between hover:bg-slate-100 transition-colors">
                         <div className="flex items-center gap-3">
                            <span>{item.icon}</span>
                            <span className="text-sm font-bold text-slate-700">{item.label}</span>
                         </div>
                         <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                      </button>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
