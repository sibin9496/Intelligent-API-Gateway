import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Trash2, Key, Check, Eye, EyeOff, Copy, RefreshCw, 
  Shield, Clock, AlertCircle, XCircle, CheckCircle, RotateCw, 
  Filter, Plus, Send, X
} from 'react-feather';

const ApiKeys = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  // Request Modal State
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [requestRateLimit, setRequestRateLimit] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchKeys = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const endpoint = isAdmin ? '/admin/keys' : '/keys/my';
      const { data } = await api.get(endpoint);
      // Handle both direct array (Admin) and object with apiKeys property (User)
      setKeys(Array.isArray(data) ? data : (data.apiKeys || []));
    } catch (err) {
      console.error('Error fetching API keys:', err);
      setError(err.response?.data?.message || 'Failed to load API keys.');
      setKeys([]);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleAction = async (id, action) => {
    let confirmMsg = '';
    if (action === 'delete') confirmMsg = 'Permanently delete this API key?';
    if (action === 'revoke') confirmMsg = 'Revoke this API key? It will no longer be active.';
    if (action === 'regenerate') confirmMsg = 'Regenerate this API key? The old key will stop working immediately.';
    
    if (confirmMsg && !confirm(confirmMsg)) return;

    try {
      setLoading(true);
      const basePath = isAdmin ? '/admin/keys' : '/keys';
      
      if (action === 'delete') {
        await api.delete(`${basePath}/${id}`);
      } else {
        await api.post(`${basePath}/${id}/${action}`);
      }
      
      await fetchKeys();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} key`);
      setLoading(false);
    }
  };

  const handleAdminStatusUpdate = async (id, status) => {
    console.log("Approving:", id);
    try {
      setLoading(true);
      await api.patch(`/admin/keys/${id}`, { status });
      
      // Optimistic UI update
      setKeys(prev =>
        prev.map(k => k._id === id ? { ...k, status } : k)
      );

      await fetchKeys();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
      setLoading(false);
    }
  };

  const handleRequestKey = async (e) => {
    e.preventDefault();
    
    // Check for duplicate pending requests
    const hasPending = keys.some(k => k.status === 'pending' && k.name === requestName);
    if (hasPending) {
      alert('You already have a pending request for a key with this name.');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/keys', { 
        name: requestName, 
        rateLimit: requestRateLimit 
      });
      
      setShowRequestModal(false);
      setRequestName('');
      setRequestRateLimit(100);
      await fetchKeys();
      alert('API key request submitted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleReveal = (id) => {
    setRevealedKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyKey = async (apiKey, id) => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert('Copy failed');
    }
  };

  const filteredKeys = keys.filter(k => {
    if (filterStatus === 'all') return true;
    return k.status === filterStatus;
  });

  const StatusBadge = ({ status }) => {
    const styles = {
      approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      pending: 'bg-amber-50 text-amber-700 border-amber-100',
      revoked: 'bg-red-50 text-red-700 border-red-100',
      rejected: 'bg-slate-50 text-slate-700 border-slate-100'
    };
    return (
      <span className={`px-2 py-1 text-[10px] font-black uppercase rounded-lg border ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
             <Key size={32} className="text-indigo-600" />
             {isAdmin ? 'System API Keys' : 'My API Keys'}
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            {isAdmin ? 'Central management for all user-generated access tokens.' : 'Manage your approved and active API access keys.'}
          </p>
        </div>
        
        {!isAdmin && (
          <button
            onClick={() => setShowRequestModal(true)}
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-200 flex items-center gap-2 active:scale-95"
          >
            <Plus size={18} /> Request New Key
          </button>
        )}
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
          {['all', 'pending', 'approved', 'revoked'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all ${
                filterStatus === s 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
           Showing {filteredKeys.length} of {keys.length} keys
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl mb-6 flex items-center gap-3 animate-reveal">
          <AlertCircle size={20} />
          <p className="font-semibold text-sm">{error}</p>
        </div>
      )}

      {/* Main Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-premium overflow-hidden transition-all">
        {loading && keys.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-slate-300">
            <RefreshCw size={48} className="animate-spin text-indigo-500" />
            <p className="font-black uppercase tracking-widest text-xs">Syncing Keys...</p>
          </div>
        ) : filteredKeys.length === 0 ? (
          <div className="p-24 text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-slate-200 border border-slate-100">
              <Key size={48} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">No keys found</h3>
            <p className="text-slate-500 max-w-sm mx-auto mb-8 font-medium">
              {isAdmin 
                ? `No keys matching the "${filterStatus}" filter were found in the system.` 
                : `You don't have any keys with "${filterStatus}" status yet.`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  {isAdmin && <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>}
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Name & Status</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">API Key Token</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Usage</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Details</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredKeys.map((k) => {
                  const isRevealed = !!revealedKeys[k._id];
                  const maskedKey = k.apiKey ? `${k.apiKey.substring(0, 8)}...${k.apiKey.substring(k.apiKey.length - 4)}` : 'Generating...';
                  
                  return (
                    <tr key={k._id} className="hover:bg-slate-50/30 transition-colors group">
                      {isAdmin && (
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 text-sm">{k.userId?.name || k.userId?.username || 'System'}</p>
                          <p className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">{k.userId?.email}</p>
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-black text-slate-800 text-sm">{k.name}</span>
                          <StatusBadge status={k.status} />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <code className="bg-slate-100 px-3 py-2 rounded-xl font-mono text-[11px] text-slate-600 border border-slate-200 min-w-[180px] text-center">
                            {isRevealed && k.apiKey ? k.apiKey : (k.status === 'approved' ? maskedKey : '****************')}
                          </code>
                          
                          {k.status === 'approved' && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => toggleReveal(k._id)}
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                title={isRevealed ? "Hide Key" : "Show Full Key"}
                              >
                                {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button
                                onClick={() => copyKey(k.apiKey, k._id)}
                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                title="Copy to Clipboard"
                              >
                                {copiedId === k._id ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                         <p className="text-sm font-black text-slate-700">{k.usageCount || 0}</p>
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Calls</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                           <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                              <Clock size={10} className="text-slate-400" />
                              <span>Limit: {k.rateLimit}/min</span>
                           </div>
                           <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                              <RotateCw size={10} />
                              <span>Created: {new Date(k.createdAt).toLocaleDateString()}</span>
                           </div>
                           {k.lastUsedAt && (
                              <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-500">
                                <CheckCircle size={10} />
                                <span>Used: {new Date(k.lastUsedAt).toLocaleDateString()}</span>
                              </div>
                           )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* Admin Specific Actions */}
                          {isAdmin && k.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAdminStatusUpdate(k._id, 'approved')}
                                className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                title="Approve Key"
                              >
                                <CheckCircle size={16} />
                              </button>
                              <button
                                onClick={() => handleAdminStatusUpdate(k._id, 'rejected')}
                                className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                title="Reject Key"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}

                          {/* Common Approved Actions */}
                          {k.status === 'approved' && (
                            <>
                              <button
                                onClick={() => handleAction(k._id, 'regenerate')}
                                className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                title="Regenerate Key"
                              >
                                <RefreshCw size={16} />
                              </button>
                              <button
                                onClick={() => handleAction(k._id, 'revoke')}
                                className="p-2 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition-all shadow-sm"
                                title="Revoke Key"
                              >
                                <Shield size={16} />
                              </button>
                            </>
                          )}

                          {/* Delete Action (Always available for owner/admin) */}
                          <button
                            onClick={() => handleAction(k._id, 'delete')}
                            className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm opacity-0 group-hover:opacity-100"
                            title="Delete Permanently"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request API Key Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl animate-scale-up relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/30">
                  <Plus size={32} />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">Request API Key</h2>
                  <p className="text-sm text-slate-500 font-medium">Provide a name for your new access token.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowRequestModal(false)}
                className="text-slate-300 hover:text-slate-900 p-2 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleRequestKey} className="space-y-6 relative">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Key Name</label>
                <input
                  type="text"
                  required
                  value={requestName}
                  onChange={(e) => setRequestName(e.target.value)}
                  placeholder="e.g. Production Mobile App"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Rate Limit (req/min)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="5000"
                  value={requestRateLimit}
                  onChange={(e) => setRequestRateLimit(parseInt(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="flex-1 px-8 py-4 bg-slate-50 text-slate-500 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition shadow-xl shadow-indigo-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <><RefreshCw size={18} className="animate-spin" /> Submitting...</> : <><Send size={18} /> Submit Request</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiKeys;