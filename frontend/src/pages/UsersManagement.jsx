import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Trash2, Edit2, Plus, ArrowLeft, Eye, Shield, Activity, Clock, Key, X, User as UserIcon, Bell } from 'react-feather';

const UsersManagement = () => {
  const { user, loginAsUser } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ username: '', email: '', role: 'user' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [insightUser, setInsightUser] = useState(null);
  const [insightData, setInsightData] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [notifyTarget, setNotifyTarget] = useState(null);
  const [notifyData, setNotifyData] = useState({ title: '', message: '', type: 'info' });
  const [createFormData, setCreateFormData] = useState({ username: '', email: '', password: '', role: 'user' });
  const [creating, setCreating] = useState(false);

  // Check if current user is admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/user-dashboard');
    }
  }, [user, navigate]);

  // Handle body scroll locking when modal is open
  useEffect(() => {
    const isAnyModalOpen = showCreateModal || !!insightUser || showNotifyModal;
    if (isAnyModalOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [showCreateModal, insightUser, showNotifyModal]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (error) {
      setError('Failed to fetch users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = (userData) => {
    setEditingId(userData._id);
    setFormData({ 
      name: userData.name || userData.username || '', 
      email: userData.email || '', 
      role: userData.role || 'user' 
    });
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', role: 'user' });
    setError('');
  };

  const handleUpdate = async (id) => {
    try {
      if (!formData.name || !formData.email) {
        setError('Name and email are required');
        return;
      }

      const { data } = await api.put(`/admin/users/${id}`, {
        name: formData.name,
        email: formData.email,
        role: formData.role
      });
      setSuccess('User updated successfully');
      setEditingId(null);
      fetchUsers(); // Refresh the list
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update user');
    }
  };

  const showInsights = async (userData) => {
    try {
      setInsightUser(userData);
      setLoadingInsights(true);
      const { data } = await api.get(`/admin/users/${userData._id || userData.id}/insights`);
      setInsightData(data);
    } catch (err) {
      if (err.response?.status === 404) {
        console.warn("Insights feature not available yet");
        alert("Insights are not yet configured for this account.");
      } else {
        console.error('Insights failed', err);
        alert("Failed to load user insights");
      }
      setInsightUser(null);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      setError('');
      const { data } = await api.post('/admin/users', createFormData);
      setSuccess('User created successfully');
      setShowCreateModal(false);
      setCreateFormData({ username: '', email: '', password: '', role: 'user' });
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleLoginAs = async (userData) => {
    if (window.confirm(`🎭 Administrative Session Switch: Log in as "${userData.username}"?`)) {
      try {
        await loginAsUser(userData._id || userData.id);
        navigate('/user-dashboard');
      } catch (err) {
        if (err.response?.status === 404) {
          console.warn("Impersonation feature not available");
          setError("Impersonation feature is disabled.");
        } else {
          setError('Impersonation failed: Access denied or session expired.');
        }
      }
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!notifyTarget) return;
    try {
      setCreating(true);
      await api.post(`/admin/users/${notifyTarget._id || notifyTarget.id}/notify`, notifyData);
      setSuccess(`Notification sent to ${notifyTarget.username}!`);
      setShowNotifyModal(false);
      setNotifyData({ title: '', message: '', type: 'info' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      if (err.response?.status === 404) {
        console.warn("Notification feature not available");
        setError("Notifications are disabled on this environment.");
      } else {
        setError(err.response?.data?.message || 'Failed to dispatch notification');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, username) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"?`)) {
      try {
        await api.delete(`/admin/users/${id}`);
        setSuccess('User deleted successfully');
        fetchUsers(); // Refresh the list
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center mt-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header with Glass Effect */}
      <div className="flex justify-between items-center bg-white/50 backdrop-blur-md p-6 rounded-2xl border border-light-200 shadow-sm transition hover:shadow-md">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">User Management</h1>
          <p className="text-text-secondary text-sm font-medium">Configure and analyze all user permissions, API access, and account lifecycles.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition shadow-lg shadow-primary/20 hover:shadow-xl active:scale-95"
          >
            <Plus size={18} />
            Add User
          </button>
          <button
            onClick={() => navigate('/admin-dashboard')}
            className="group flex items-center gap-2 px-5 py-2.5 bg-light-100 text-text-primary rounded-xl hover:bg-light-200 transition shadow-sm hover:shadow active:scale-95"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition" />
            Dashboard
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {error && (
          <div className="bg-danger/10 text-danger p-4 rounded-lg mb-4 border border-danger/20">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-success/10 text-success p-4 rounded-lg mb-4 border border-success/20">
            {success}
          </div>
        )}

        <div className="card rounded-2xl border border-light-200 shadow-soft overflow-hidden">
          {loading ? (
            <div className="p-20 text-center text-text-secondary flex flex-col items-center gap-3">
               <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
               <p className="font-medium">Fetching secure user records...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-light-50 border-b border-light-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary uppercase tracking-widest">User ID</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary uppercase tracking-widest">Identity</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary uppercase tracking-widest">Requests</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary uppercase tracking-widest">Access & Role</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary uppercase tracking-widest">Registration</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-text-secondary uppercase tracking-widest">Control Panel</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-text-secondary">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    users.map((userData) => {
                      const displayName = userData.name || userData.username || 'Unknown User';
                      const initial = displayName.substring(0, 1).toUpperCase();
                      
                      return (
                      <tr key={userData._id} className="group border-b border-light-100 hover:bg-light-50/50 transition duration-150 cursor-pointer">
                        {editingId === userData._id ? (
                          <>
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                value={formData.name || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, name: e.target.value })
                                }
                                className="input-field text-sm"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="email"
                                value={formData.email}
                                onChange={(e) =>
                                  setFormData({ ...formData, email: e.target.value })
                                }
                                className="input-field text-sm"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <select
                                value={formData.role}
                                onChange={(e) =>
                                  setFormData({ ...formData, role: e.target.value })
                                }
                                className="input-field text-sm"
                              >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => handleUpdate(userData._id)}
                                className="px-3 py-2 bg-success text-white rounded-lg hover:bg-success/90 mr-2 text-sm transition"
                              >
                                Save
                              </button>
                              <button
                                onClick={handleCancel}
                                className="px-3 py-2 bg-light-300 text-text-primary rounded-lg hover:bg-light-400 text-sm transition"
                              >
                                Cancel
                              </button>
                            </td>
                            <td></td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-5">
                              <code className="px-2 py-1 bg-light-100 rounded text-[10px] text-text-secondary border border-light-200 font-mono">
                                {userData._id.substring(0, 12)}
                              </code>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shadow-inner">
                                  {initial}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-text-primary leading-none mb-1">{displayName}</p>
                                  <p className="text-xs text-text-secondary">{userData.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 text-center">
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-light-100 rounded-lg text-xs font-black text-primary border border-light-200">
                                <Key size={12} />
                                {userData.keyCount || 0}
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-2">
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${
                                  userData.role === 'admin'
                                    ? 'bg-purple-100 text-purple-700 shadow-sm shadow-purple-200/50 border border-purple-200'
                                    : 'bg-primary/5 text-primary border border-primary/20'
                                }`}>
                                  {userData.role}
                                </span>
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-sm border ${
                                  userData.isActive !== false 
                                    ? 'bg-success/5 text-success border-success/20 shadow-success-200/20' 
                                    : 'bg-danger/5 text-danger border-danger/20 shadow-danger-200/20'
                                }`}>
                                  {userData.isActive !== false ? 'ACTIVE' : 'LOCKED'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                                <div className="flex items-center gap-1.5 text-text-secondary text-xs font-semibold">
                                  <Clock size={12} />
                                  {new Date(userData.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                            </td>
                            <td className="px-6 py-5 text-center">
                              <div className="flex items-center justify-center gap-2 opacity-80 group-hover:opacity-100 transition duration-300">
                                <button
                                  onClick={() => showInsights(userData)}
                                  className="p-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition shadow-sm hover:shadow hover:scale-110 active:scale-95"
                                  title="Detailed Insights"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => handleEdit(userData)}
                                  className="p-2 bg-secondary text-white rounded-xl hover:bg-secondary/90 transition shadow-sm hover:shadow hover:scale-110 active:scale-95"
                                  title="Edit Credentials"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      await api.patch(`/admin/users/${userData._id}/status`, { isActive: userData.isActive === false });
                                      fetchUsers();
                                    } catch (e) { setError('Failed to toggle status'); }
                                  }}
                                  className={`p-2 rounded-xl text-white transition shadow-sm hover:shadow hover:scale-110 active:scale-95 ${
                                    userData.isActive !== false ? 'bg-amber-500 hover:bg-amber-600' : 'bg-green-500 hover:bg-green-600'
                                  }`}
                                  title={userData.isActive !== false ? 'Lock Account' : 'Unlock Account'}
                                >
                                  <Shield size={16} />
                                </button>
                                <button
                                  onClick={() => {
                                    setNotifyTarget(userData);
                                    setShowNotifyModal(true);
                                  }}
                                  className="p-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition shadow-sm hover:shadow hover:scale-110 active:scale-95"
                                  title="Send Message/Notification"
                                >
                                  <Bell size={16} />
                                </button>
                                <button
                                  onClick={() => handleLoginAs(userData)}
                                  className="p-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition shadow-sm hover:shadow hover:scale-110 active:scale-95"
                                  title="Log In Individually (Admin Mode)"
                                >
                                  <UserIcon size={16} />
                                </button>
                                <button
                                  onClick={() => handleDelete(userData._id, displayName)}
                                  className="p-2 bg-danger text-white rounded-xl hover:bg-danger/90 transition shadow-sm hover:shadow hover:scale-110 active:scale-95"
                                  title="Termniate User"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="modal">
          <div className="modal-content w-full max-w-md">
            <div className="p-8 border-b border-light-100 bg-gradient-to-br from-primary/5 to-transparent">
              <div className="flex justify-between items-center mb-2">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <Plus size={24} />
                </div>
                <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-light-100 rounded-full transition">
                  <X size={20} className="text-text-secondary" />
                </button>
              </div>
              <h2 className="text-2xl font-bold text-text-primary">Add Individual User</h2>
              <p className="text-text-secondary text-sm">Register a new user directly into the system.</p>
            </div>

            <form onSubmit={handleCreateUser} className="p-8 space-y-5">
              <div>
                <label className="block text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Username</label>
                <input
                  type="text"
                  required
                  placeholder="Choosing a unique username..."
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  value={createFormData.username}
                  onChange={(e) => setCreateFormData({...createFormData, username: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="user@example.com"
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  value={createFormData.email}
                  onChange={(e) => setCreateFormData({...createFormData, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Initial Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  value={createFormData.password}
                  onChange={(e) => setCreateFormData({...createFormData, password: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Account Role</label>
                <select
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition appearance-none"
                  value={createFormData.role}
                  onChange={(e) => setCreateFormData({...createFormData, role: e.target.value})}
                >
                  <option value="user">Standard User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 bg-light-100 text-text-primary font-bold rounded-xl hover:bg-light-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Insights Modal */}
      {insightUser && (
        <div className="modal">
          <div className="modal-content w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-light-200 flex justify-between items-center bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary/20">
                  {(insightUser.name || insightUser.username || 'U').substring(0, 1).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-text-primary">{insightUser.name || insightUser.username || 'Unknown User'}</h2>
                  <p className="text-text-secondary">{insightUser.email}</p>
                </div>
              </div>
              <button 
                onClick={() => { setInsightUser(null); setInsightData(null); }}
                className="p-2 hover:bg-light-100 rounded-lg transition"
              >
                <X size={24} className="text-text-secondary" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loadingInsights ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-text-secondary font-medium animate-pulse">Analyzing user patterns...</p>
                </div>
              ) : insightData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Security & Identity */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-text-primary uppercase tracking-wider mb-4">
                        <Shield size={16} className="text-primary" />
                        Account Security
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between p-3 bg-light-50 rounded-lg border border-light-100">
                          <span className="text-text-secondary text-sm">Role</span>
                          <span className="font-bold text-primary uppercase text-sm">{insightData.security.role}</span>
                        </div>
                        <div className="flex justify-between p-3 bg-light-50 rounded-lg border border-light-100">
                          <span className="text-text-secondary text-sm">Status</span>
                          <span className={`font-bold text-sm ${insightData.security.isActive ? 'text-success' : 'text-danger'}`}>
                            {insightData.security.isActive ? 'ACTIVE' : 'DISABLED'}
                          </span>
                        </div>
                        <div className="flex justify-between p-3 bg-light-50 rounded-lg border border-light-100">
                          <span className="text-text-secondary text-sm">Member Since</span>
                          <span className="text-text-primary font-medium text-sm">
                            {new Date(insightData.security.accountCreated).toLocaleDateString(undefined, { dateStyle: 'long' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-text-primary uppercase tracking-wider mb-4">
                        <Activity size={16} className="text-secondary" />
                        API Footprint
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
                          <p className="text-text-secondary text-xs mb-1">Total API Keys</p>
                          <p className="text-2xl font-bold text-secondary">{insightData.apiUsage.keyCount}</p>
                        </div>
                        <div className="p-4 bg-success/5 rounded-xl border border-success/10">
                          <p className="text-text-secondary text-xs mb-1">Active Keys</p>
                          <p className="text-2xl font-bold text-success">{insightData.apiUsage.activeKeys}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Recent Activity */}
                  <div className="flex flex-col">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-text-primary uppercase tracking-wider mb-4">
                      <Clock size={16} className="text-accent" />
                      Recent API Traffic
                    </h4>
                    <div className="flex-1 border border-light-100 rounded-xl overflow-hidden bg-white">
                      {insightData.apiUsage.recentActivity.length > 0 ? (
                        <div className="divide-y divide-light-50">
                          {insightData.apiUsage.recentActivity.map((log, i) => (
                            <div key={i} className="p-3 text-sm flex items-center justify-between hover:bg-light-50">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                                  log.method === 'GET' ? 'bg-blue-500' :
                                  log.method === 'POST' ? 'bg-green-500' : 'bg-purple-500'
                                }`}>
                                  {log.method}
                                </span>
                                <span className="font-mono text-xs truncate max-w-[120px]">{log.path}</span>
                              </div>
                              <div className="text-right">
                                <p className={`font-bold text-xs ${log.status < 400 ? 'text-success' : 'text-danger'}`}>{log.status}</p>
                                <p className="text-[10px] text-text-secondary">{new Date(log.time).toLocaleTimeString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center p-10 text-center text-text-secondary italic">
                          <Activity size={32} className="opacity-10 mb-2" />
                          <p className="text-sm">No recent API activity detected for this user.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-text-secondary">Unable to load insights.</div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-light-200 flex justify-end">
              <button 
                onClick={() => { setInsightUser(null); setInsightData(null); }}
                className="px-6 py-2 bg-light-200 text-text-primary font-bold rounded-xl hover:bg-light-300 transition shadow-sm"
              >
                Close Insights
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Notification Modal - Premium Light Theme */}
      {showNotifyModal && (
        <div className="modal">
          <div className="modal-content w-full max-w-lg p-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full -mr-16 -mt-16" />
            
            <div className="flex justify-between items-center mb-10 relative z-10">
              <div>
                <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 rounded-2xl">
                    <Bell className="text-primary" />
                  </div>
                  Direct Alert
                </h2>
                <p className="text-slate-400 text-[10px] mt-2 uppercase tracking-widest font-black">Target Profile: <span className="text-primary">{notifyTarget?.name || notifyTarget?.username || 'User'}</span></p>
              </div>
              <button 
                onClick={() => setShowNotifyModal(false)}
                className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-all active:scale-90"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSendNotification} className="space-y-8 relative z-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Event Heading</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Account Security Update"
                  value={notifyData.title}
                  onChange={(e) => setNotifyData({ ...notifyData, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Dispatch Content</label>
                <textarea
                  required
                  placeholder="Describe the target announcement..."
                  rows={4}
                  value={notifyData.message}
                  onChange={(e) => setNotifyData({ ...notifyData, message: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all outline-none resize-none placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Visual Priority</label>
                <select
                  value={notifyData.type}
                  onChange={(e) => setNotifyData({ ...notifyData, type: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all outline-none appearance-none"
                >
                  <option value="info">General Info (Blue)</option>
                  <option value="success">Fulfillment (Green)</option>
                  <option value="warning">System Alert (Amber)</option>
                  <option value="danger">Critical Notice (Red)</option>
                </select>
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setShowNotifyModal(false)}
                  className="flex-1 px-6 py-5 bg-slate-100 text-slate-600 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-200 transition"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 bg-primary text-white font-black rounded-2xl px-6 py-5 hover:bg-primary-hover shadow-xl shadow-primary/20 transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? 'Pushing...' : 'Dispatch Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
