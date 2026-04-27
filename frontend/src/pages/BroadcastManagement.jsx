import { useState, useEffect } from 'react';
import { Send, Info, AlertTriangle, CheckCircle, Shield, RefreshCw, Users, Bell } from 'react-feather';
import api from '../services/api';

const TYPE_OPTIONS = [
  { id: 'info',    icon: Info,            label: 'Informational',  color: 'border-blue-400 bg-blue-50 text-blue-700' },
  { id: 'success', icon: CheckCircle,     label: 'Good News',      color: 'border-emerald-400 bg-emerald-50 text-emerald-700' },
  { id: 'warning', icon: AlertTriangle,   label: 'Warning',        color: 'border-amber-400 bg-amber-50 text-amber-700' },
  { id: 'danger',  icon: Shield,          label: 'Critical',       color: 'border-red-400 bg-red-50 text-red-700' },
];

const BroadcastManagement = () => {
  const [title,        setTitle]        = useState('');
  const [message,      setMessage]      = useState('');
  const [type,         setType]         = useState('info');
  const [targetMode,   setTargetMode]   = useState('all');   // 'all' | 'specific'
  const [userId,       setUserId]       = useState('');
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [success,      setSuccess]      = useState('');
  const [error,        setError]        = useState('');

  useEffect(() => {
    api.get('/admin/users')
      .then(({ data }) => setUsers(data.filter(u => u.role !== 'admin')))
      .catch(() => {});
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    if (targetMode === 'specific' && !userId) {
      setError('Please select a user to notify.'); return;
    }
    setLoading(true); setError(''); setSuccess('');
    try {
      const payload = {
        title, message, type,
        userIds: targetMode === 'all' ? ['all'] : [userId],
      };
      const { data } = await api.post('/admin/notifications/broadcast', payload);
      setSuccess(data.message || 'Notification sent!');
      setTitle(''); setMessage(''); setUserId('');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  const activeType = TYPE_OPTIONS.find(t => t.id === type);

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 md:p-10">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 bg-indigo-100 rounded-2xl flex items-center justify-center">
              <Bell size={22} className="text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text-primary">Send Notification</h1>
              <p className="text-text-secondary text-sm">Send messages to all users or a specific user.</p>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-light-200 shadow-sm overflow-hidden">
          <form onSubmit={handleSend}>
            <div className="p-6 space-y-6">

              {/* ── Audience ── */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase tracking-widest mb-3">Send To</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTargetMode('all')}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      targetMode === 'all'
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-light-200 text-text-secondary hover:border-primary/30'
                    }`}
                  >
                    <Users size={20} />
                    <div className="text-left">
                      <p className="font-bold text-sm">All Users</p>
                      <p className="text-xs opacity-70">{users.length} member{users.length !== 1 ? 's' : ''}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetMode('specific')}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      targetMode === 'specific'
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-light-200 text-text-secondary hover:border-primary/30'
                    }`}
                  >
                    <Send size={20} />
                    <div className="text-left">
                      <p className="font-bold text-sm">Specific User</p>
                      <p className="text-xs opacity-70">Choose one person</p>
                    </div>
                  </button>
                </div>

                {targetMode === 'specific' && (
                  <div className="mt-3">
                    <select
                      value={userId}
                      onChange={e => setUserId(e.target.value)}
                      className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition appearance-none text-sm font-medium"
                      required={targetMode === 'specific'}
                    >
                      <option value="">— Select a user —</option>
                      {users.map(u => (
                        <option key={u._id || u.id} value={u._id || u.id}>
                          {u.username} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* ── Title ── */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase tracking-widest mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. System Maintenance Notice"
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition text-sm"
                />
              </div>

              {/* ── Message ── */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase tracking-widest mb-2">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full px-4 py-3 bg-light-50 border border-light-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition text-sm resize-none"
                />
              </div>

              {/* ── Type ── */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase tracking-widest mb-3">Notification Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TYPE_OPTIONS.map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setType(opt.id)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-xs font-bold ${
                          type === opt.id ? opt.color + ' border-current' : 'border-light-200 text-text-secondary hover:border-primary/30'
                        }`}
                      >
                        <Icon size={18} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* ── Footer / Send ── */}
            <div className="px-6 pb-6">
              {success && (
                <div className="mb-4 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-medium">
                  <CheckCircle size={16} /> {success}
                </div>
              )}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || !title.trim() || !message.trim()}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? (
                  <><RefreshCw size={16} className="animate-spin" /> Sending...</>
                ) : (
                  <><Send size={16} /> {targetMode === 'all' ? `Send to All Users (${users.length})` : 'Send to User'}</>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Preview card */}
        {(title || message) && (
          <div className="mt-6">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-widest mb-3">Preview</p>
            <div className={`p-5 rounded-2xl border-2 bg-white shadow-sm flex gap-4 ${activeType?.color || ''}`}>
              {activeType && <activeType.icon size={22} className="shrink-0 mt-0.5" />}
              <div>
                <p className="font-bold text-base">{title || '—'}</p>
                <p className="text-sm mt-1 opacity-80">{message || '—'}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default BroadcastManagement;
