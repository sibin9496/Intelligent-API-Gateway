import { useState, useEffect } from 'react';
import { Mail, Clock, Shield, Calendar, Search, RefreshCw, Send, Trash2 } from 'react-feather';
import api from '../services/api';

const SubscriptionsManagement = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState('');

    const fetchSubscriptions = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/admin/subscriptions');
            setSubscriptions(data);
        } catch (err) {
            setError('Failed to load subscribers list.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const filteredSubs = subscriptions.filter(sub => 
        sub.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-white via-white/80 to-primary bg-clip-text text-transparent mb-2">
                        Audience Outreach
                    </h1>
                    <p className="text-text-secondary flex items-center gap-2">
                        <Mail className="text-primary" size={16} />
                        Manage your newsletter subscribers and global leads.
                    </p>
                </div>
                
                <div className="flex gap-4">
                    <button 
                        onClick={fetchSubscriptions}
                        className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition group"
                        title="Refresh Data"
                    >
                        <RefreshCw size={20} className={`text-white/60 group-hover:text-primary transition-transform ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                        <input 
                            type="text"
                            placeholder="Search leads..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all w-64"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content */}
            {error && (
                <div className="p-4 bg-danger/10 border border-danger/20 rounded-2xl text-danger mb-8 flex items-center gap-3">
                    <Shield size={20} />
                    {error}
                </div>
            )}

            {loading && subscriptions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-text-secondary animate-pulse font-medium">Synchronizing Audience Data...</p>
                </div>
            ) : filteredSubs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/5 border border-white/10 rounded-3xl text-center px-6">
                    <div className="p-4 bg-white/10 rounded-full mb-4">
                        <Mail size={40} className="text-white/20" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Subscribers Found</h3>
                    <p className="text-text-secondary max-w-sm">Capture new leads via the website footer to see them appear here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSubs.map((sub) => (
                        <div 
                            key={sub._id}
                            className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-primary/30 transition-all duration-300 group hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-primary/10 rounded-2xl group-hover:bg-primary/20 transition duration-300">
                                    <Mail className="text-primary" size={20} />
                                </div>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-500/20">
                                    {sub.status || 'Active'}
                                </span>
                            </div>
                            
                            <h3 className="text-lg font-bold text-white mb-2 truncate" title={sub.email}>
                                {sub.email}
                            </h3>
                            
                            <div className="flex items-center gap-4 text-text-secondary text-xs border-t border-white/5 pt-4">
                                <div className="flex items-center gap-1.5">
                                    <Clock size={14} className="text-primary/60" />
                                    Joined {new Date(sub.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Summary Stats */}
            {!loading && subscriptions.length > 0 && (
                <div className="mt-12 p-6 bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-3xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-primary text-white rounded-2xl shadow-xl shadow-primary/20">
                            <Send size={24} />
                        </div>
                        <div>
                            <h4 className="text-xl font-bold text-white">Reach Your Audience</h4>
                            <p className="text-text-secondary text-sm">You have {subscriptions.length} active subscribers ready for outreach.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionsManagement;
