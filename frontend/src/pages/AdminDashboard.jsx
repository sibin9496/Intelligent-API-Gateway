import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import MetricCard from '../components/MetricCard';
import QuickLinks from '../components/QuickLinks';
import { 
    Users, Activity, Key, Check, X, ChevronRight, 
    Shield, Clock, AlertTriangle, CheckCircle, LogOut, Settings, Star, MessageSquare 
} from 'react-feather';


const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalKeys: 0,
        approvedKeys: 0,
        revokedKeys: 0,
        pendingKeys: 0,
        recentLogs: [],
    });
    // Safe numeric accessor
    const safeNum = (v) => (typeof v === 'number' ? v : 0);
    const [userCount, setUserCount] = useState(0);
    const [recentUsers, setRecentUsers] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [pendingKeys, setPendingKeys] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const results = await Promise.allSettled([
                api.get('/admin/stats'),
                api.get('/admin/users'),
                api.get('/admin/options'),
                api.get('/admin/keys')
            ]);

            const statsRes = results[0].status === 'fulfilled' ? results[0].value.data : { 
                totalUsers: 0, totalKeys: 0, approvedKeys: 0, 
                revokedKeys: 0, pendingKeys: 0, recentLogs: [] 
            };
            const usersRes = results[1].status === 'fulfilled' ? results[1].value.data : [];
            const optionsRes = results[2].status === 'fulfilled' ? results[2].value.data : [];
            const keysRes = results[3].status === 'fulfilled' ? results[3].value.data : { apiKeys: [] };

            setStats(statsRes);
            setUserCount(statsRes.totalUsers || 0);
            
            const sortedUsers = (Array.isArray(usersRes) ? usersRes : [])
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setRecentUsers(sortedUsers.slice(0, 5));

            // Filter pending keys for dashboard
            const allKeys = Array.isArray(keysRes) ? keysRes : (keysRes.apiKeys || []);
            setPendingKeys(allKeys.filter(k => k.status === 'pending'));
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Only check role after user is fully loaded by PrivateRoute
        if (user && user.role !== 'admin') {
            console.warn('❌ AdminDashboard: Non-admin user attempted access, redirecting');
            navigate('/user-dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        fetchData();
    }, []);

    const handleApproveKey = async (id) => {
        try {
            setLoading(true);
            await api.patch(`/admin/keys/${id}`, { status: 'approved' });
            setSuccess('API key approved successfully!');
            fetchData();
            setTimeout(() => setSuccess(''), 4000);
        } catch (error) {
            console.error('Failed to approve key', error);
            setError('Failed to approve API key');
        } finally {
            setLoading(false);
        }
    };

    const handleDeclineKey = async (id) => {
        if (confirm('Decline this API key request? It will be permanently removed.')) {
            try {
                setLoading(true);
                await api.patch(`/admin/keys/${id}`, { status: 'rejected' });
                setSuccess('API key declined and removed.');
                fetchData();
                setTimeout(() => setSuccess(''), 4000);
            } catch (error) {
                console.error('Failed to decline key', error);
                setError('Failed to decline API key');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-light-50">


            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Notifications */}
                {success && (
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl font-bold flex items-center gap-3 animate-reveal">
                        <CheckCircle size={20} />
                        {success}
                    </div>
                )}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl font-bold flex items-center gap-3 animate-reveal">
                        <AlertTriangle size={20} />
                        {error}
                    </div>
                )}
                {/* Welcome Section */}
                <div className="mb-10">
                    <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Welcome back, {user?.name || user?.username || 'Admin'}! 👋</h2>
                    <p className="text-lg text-slate-500 font-medium">Here's what's happening with your system today.</p>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-12 gap-6 mb-8">
                    <div className="col-span-12 md:col-span-6 lg:col-span-4">
                        <MetricCard
                            title="Total API Keys"
                            value={safeNum(stats.totalKeys).toLocaleString()}
                            icon={Key}
                            color="primary"
                        />
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-4">
                        <MetricCard
                            title="Approved Keys"
                            value={safeNum(stats.approvedKeys).toLocaleString()}
                            icon={CheckCircle}
                            color="success"
                        />
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-4">
                        <MetricCard
                            title="Revoked Keys"
                            value={safeNum(stats.revokedKeys).toLocaleString()}
                            icon={Shield}
                            color="danger"
                        />
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-4">
                        <MetricCard
                            title="Total Users"
                            value={safeNum(stats.totalUsers).toLocaleString()}
                            icon={Users}
                            color="primary"
                        />
                    </div>
                    <div className="col-span-12 lg:col-span-4">
                        <div 
                          onClick={() => navigate('/logs')}
                          className="bg-white rounded-[2rem] shadow-sm border border-slate-100 h-full p-8 flex items-center justify-between transition-all hover:shadow-md cursor-pointer hover:border-primary group"
                        >
                            <div>
                                <p className="text-slate-500 font-bold uppercase tracking-wider text-sm mb-2 group-hover:text-primary transition-colors">System Logs</p>
                                <p className="text-5xl font-black text-primary">{safeNum(stats.recentLogs?.length || 0)}</p>
                            </div>
                            <div className="p-5 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                                <Activity size={48} />
                            </div>
                        </div>
                    </div>
                    <div className="col-span-12 lg:col-span-4">
                        <div 
                          onClick={() => navigate('/api-keys')}
                          className="bg-white rounded-[2rem] shadow-sm border border-slate-100 h-full p-8 flex items-center justify-between transition-all hover:shadow-md cursor-pointer hover:border-amber-500 group"
                        >
                            <div>
                                <p className="text-slate-500 font-bold uppercase tracking-wider text-sm mb-2 group-hover:text-amber-500 transition-colors">Key Approvals</p>
                                <p className={`text-5xl font-black ${safeNum(stats.pendingKeys) > 0 ? 'text-amber-500' : 'text-slate-200'}`}>{safeNum(stats.pendingKeys)}</p>
                            </div>
                            <div className={`p-5 rounded-2xl ${safeNum(stats.pendingKeys) > 0 ? 'bg-amber-50 text-amber-500' : 'bg-slate-50 text-slate-200'} group-hover:scale-110 transition-transform`}>
                                <Shield size={48} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <QuickLinks />

                
                {/* Pending Key Requests List */}
                <div className="bg-white rounded-[2rem] shadow-sm border border-amber-100 mb-10 overflow-hidden">
                  <div className="flex justify-between items-center bg-amber-50/50 p-6 sm:p-8 border-b border-amber-100">
                    <div>
                        <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                           <Shield className="text-amber-600" size={24} />
                           Pending API Key Requests
                        </h3>
                        <p className="text-slate-500 font-medium text-sm mt-1">Users waiting for API access approval.</p>
                    </div>
                    {pendingKeys.length > 5 && <button onClick={() => navigate('/admin/users')} className="text-amber-700 text-sm font-bold hover:underline bg-amber-100 px-4 py-2 rounded-xl transition">View All</button>}
                  </div>
                  <div className="p-0">
                    {pendingKeys.length > 0 ? (
                      <div className="divide-y divide-amber-100">
                        {pendingKeys.slice(0, 5).map(k => (
                          <div key={k._id} className="p-6 flex items-center justify-between hover:bg-amber-50/30 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold shadow-inner">
                                <Key size={20} />
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 text-lg leading-tight">{k.name}</p>
                                <p className="text-sm text-slate-500 font-medium mt-1">User: <span className="font-mono text-xs">{(k.userId?.name || k.userId?._id || (typeof k.userId === 'string' ? k.userId : 'Unknown'))}</span></p>
                                <p className="text-[11px] text-slate-400 italic mt-0.5 font-mono">ID: {k._id}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleApproveKey(k._id)}
                                className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition shadow-sm hover:scale-105 flex items-center gap-1"
                                title="Approve Request"
                              >
                                <Check size={14} /> Approve
                              </button>
                              <button 
                                onClick={() => handleDeclineKey(k._id)}
                                className="px-3 py-1.5 bg-danger text-white text-xs font-bold rounded-lg hover:bg-danger/90 transition shadow-sm hover:scale-105 flex items-center gap-1"
                                title="Decline Request"
                              >
                                <X size={14} /> Decline
                              </button>
                              <button 
                                onClick={() => navigate('/admin/users')}
                                className="p-1.5 text-text-secondary hover:text-text-primary transition"
                                title="Details"
                              >
                                <ChevronRight size={18} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-text-secondary italic">No pending API key requests.</div>
                    )}
                  </div>
                </div>

                {/* Recent Users List */}
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 mb-10 overflow-hidden">
                  <div className="flex justify-between items-center bg-slate-50 p-6 sm:p-8 border-b border-slate-100">
                    <div>
                        <h3 className="text-xl font-extrabold text-slate-800">Recent Registrations</h3>
                        <p className="text-slate-500 font-medium text-sm mt-1">The latest members to join your platform.</p>
                    </div>
                    <button onClick={() => navigate('/admin/users')} className="text-slate-700 text-sm font-bold hover:underline bg-slate-200/50 px-4 py-2 rounded-xl transition">View All</button>
                  </div>
                  <div className="p-0">
                    {recentUsers.length > 0 ? (
                      <div className="divide-y divide-light-100">
                        {recentUsers.map(u => {
                          const displayName = u.name || u.username || 'Unknown';
                          return (
                          <div key={u._id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg shadow-inner">
                                {displayName.substring(0, 1).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 text-lg leading-tight">{displayName}</p>
                                <p className="text-sm text-slate-500 font-medium mt-1">{u.email}</p>
                                <p className="text-[11px] text-slate-400 italic mt-0.5 font-mono">ID: {u._id}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="block text-xs font-bold text-primary mb-1">{u.keyCount || 0} API Keys</span>
                              <span className="text-xs text-text-secondary italic">
                                Joined {new Date(u.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        );
                        })}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-text-secondary italic">No recent registrations found.</div>
                    )}
                  </div>
                </div>



            </div>
        </div>
    );
};

export default AdminDashboard;
