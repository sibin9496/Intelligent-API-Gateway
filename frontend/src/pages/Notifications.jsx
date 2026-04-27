import React, { useState, useEffect } from 'react';
import {
  Bell, Check, Trash2, Info, AlertTriangle, CheckCircle, Clock,
  Send, RefreshCw, Users, MessageSquare, X
} from 'react-feather';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

/* ─── Icon helpers ──────────────────────────────────────────── */
const getIcon = (type) => {
  switch (type) {
    case 'success': return <CheckCircle className="text-green-500" size={22} />;
    case 'warning': return <AlertTriangle className="text-amber-500" size={22} />;
    case 'danger':  return <AlertTriangle className="text-red-500" size={22} />;
    case 'system':  return <Clock className="text-slate-400" size={22} />;
    default:        return <Info className="text-indigo-500" size={22} />;
  }
};

const getBg = (type, read) => {
  if (read) return 'bg-white';
  const map = { success: 'bg-green-50/60', warning: 'bg-amber-50/60', danger: 'bg-red-50/60', info: 'bg-blue-50/60', system: 'bg-gray-50/60' };
  return map[type] || 'bg-gray-50';
};

/* ─── TYPE_OPTIONS for admin form ──────────────────────────── */
const TYPE_OPTIONS = [
  { id: 'info',    label: 'Info',     color: 'border-blue-400 text-blue-700 bg-blue-50' },
  { id: 'success', label: 'Success',  color: 'border-green-400 text-green-700 bg-green-50' },
  { id: 'warning', label: 'Warning',  color: 'border-amber-400 text-amber-700 bg-amber-50' },
  { id: 'danger',  label: 'Critical', color: 'border-red-400 text-red-700 bg-red-50' },
];

/* ─── Admin View ────────────────────────────────────────────── */
const AdminNotificationsPanel = () => {
  const [title,      setTitle]      = useState('');
  const [message,    setMessage]    = useState('');
  const [type,       setType]       = useState('info');
  const [targetMode, setTargetMode] = useState('all'); // 'all' | 'specific'
  const [userId,     setUserId]     = useState('');
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [success,    setSuccess]    = useState('');
  const [error,      setError]      = useState('');

  // Thread viewer states
  const [sentNotifs, setSentNotifs] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    api.get('/admin/users')
      .then(({ data }) => setUsers(Array.isArray(data) ? data.filter(u => u.role !== 'admin') : []))
      .catch(() => {});
      
    // Fetch sent notifications for the thread viewer
    api.get('/admin/notifications/sent')
      .then(({ data }) => setSentNotifs(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const loadThread = async (id) => {
    try {
      const { data } = await api.get(`/admin/notifications/${id}/responses`);
      setResponses(data);
      setActiveThread(id);
    } catch (err) {
      alert("Failed to load thread responses");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    if (targetMode === 'specific' && !userId) { setError('Please select a target user.'); return; }

    setLoading(true); setError(''); setSuccess('');
    try {
      const payload = {
        title, message, type,
        userIds: targetMode === 'all' ? ['all'] : [userId],
      };
      const { data } = await api.post('/admin/notifications/broadcast', payload);
      setSuccess(data.message || 'Notification sent successfully!');
      setTitle(''); setMessage(''); setUserId('');
      setTimeout(() => setSuccess(''), 6000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen py-10 px-4 sm:px-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Bell size={24} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Send Notification</h1>
            <p className="text-gray-500 text-sm">Send messages to users from the admin panel.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <form onSubmit={handleSend}>
            <div className="p-6 space-y-6">

              {/* Audience */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Send To</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { mode: 'all',      icon: Users,         label: 'All Users',    sub: `${users.length} member${users.length !== 1 ? 's' : ''}` },
                    { mode: 'specific', icon: MessageSquare, label: 'Specific User', sub: 'Choose one person' },
                  ].map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => setTargetMode(opt.mode)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                          targetMode === opt.mode
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-500 hover:border-indigo-300'
                        }`}
                      >
                        <Icon size={20} />
                        <div className="text-left">
                          <p className="font-bold text-sm">{opt.label}</p>
                          <p className="text-xs opacity-70">{opt.sub}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {targetMode === 'specific' && (
                  <div className="mt-3">
                    <select
                      value={userId}
                      onChange={e => setUserId(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none transition text-sm font-medium"
                      required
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

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. System Maintenance Notice"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none transition text-sm"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Write your notification message here..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none transition text-sm resize-none"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Type</label>
                <div className="flex flex-wrap gap-2">
                  {TYPE_OPTIONS.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setType(opt.id)}
                      className={`px-4 py-2 rounded-xl border-2 text-xs font-bold transition-all ${
                        type === opt.id ? opt.color + ' border-current' : 'border-gray-200 text-gray-500 hover:border-gray-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-6 space-y-3">
              {success && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-medium">
                  <CheckCircle size={16} /> {success}
                </div>
              )}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || !title.trim() || !message.trim()}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading
                  ? <><RefreshCw size={16} className="animate-spin" /> Sending...</>
                  : <><Send size={16} /> {targetMode === 'all' ? `Send to All Users (${users.length})` : 'Send to User'}</>
                }
              </button>
            </div>
          </form>
        </div>

        {/* Live preview */}
        {(title || message) && (
          <div className="mt-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Preview</p>
            <div className={`p-5 rounded-2xl border-2 bg-white shadow-sm flex gap-4 ${TYPE_OPTIONS.find(t => t.id === type)?.color || ''}`}>
              {getIcon(type)}
              <div>
                <p className="font-bold text-base">{title || '—'}</p>
                <p className="text-sm mt-1 opacity-80">{message || '—'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Thread Viewer */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare size={20} /> Active Conversation Threads
          </h2>
          <div className="space-y-4">
            {sentNotifs.length === 0 ? (
              <p className="text-sm text-gray-500">No recent notifications sent.</p>
            ) : (
              sentNotifs.map(sn => (
                <div key={sn._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{sn.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{sn.message}</p>
                    </div>
                    <button 
                      onClick={() => activeThread === sn._id ? setActiveThread(null) : loadThread(sn._id)}
                      className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition"
                    >
                      {activeThread === sn._id ? 'Close Thread' : 'View Replies'}
                    </button>
                  </div>
                  
                  {activeThread === sn._id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                      {responses.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">No replies yet.</p>
                      ) : (
                        responses.map(resp => (
                          <div key={resp._id} className="bg-gray-50 p-3 rounded-xl border border-gray-100 ml-4 border-l-4 border-l-blue-400">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-black text-gray-700 uppercase tracking-wider">{resp.sender === 'user' ? 'User Reply' : 'Admin'}</span>
                              <span className="text-[10px] text-gray-400">{new Date(resp.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-gray-800">{resp.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── User View: Inbox ────────────────────────────────────── */
const UserNotificationsInbox = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/notifications');
      // Group by parentId to create threads or just show top-level
      const threads = (Array.isArray(data) ? data : []).filter(n => !n.parentId);
      setNotifications(threads);
    } catch (e) {
      console.error('Failed to load notifications', e);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markAsRead = async (id) => {
    setNotifications(prev => prev.map(n => (n._id === id || n.id === id) ? { ...n, read: true } : n));
    try { await api.post('/auth/notifications', { action: 'mark_read', id }); } catch (_) {}
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try { await api.post('/auth/notifications', { action: 'mark_all_read' }); } catch (_) {}
  };

  const deleteNotif = async (id) => {
    setNotifications(prev => prev.filter(n => n._id !== id && n.id !== id));
    try { await api.post('/auth/notifications', { action: 'delete', id }); } catch (_) {}
  };

  const clearAll = async () => {
    setNotifications([]);
    try { await api.post('/auth/notifications', { action: 'clear_all' }); } catch (_) {}
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="bg-[#f8fafc] min-h-screen py-10 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center relative">
              <Bell size={24} className="text-indigo-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              <p className="text-gray-500 text-sm">
                {unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={fetchNotifs}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition font-medium"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition font-medium"
              >
                <Check size={14} /> Mark all read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 border border-red-100 rounded-xl hover:bg-red-50 transition font-medium"
              >
                <Trash2 size={14} /> Clear all
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-3">
              <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-500 font-medium">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded-full flex items-center justify-center mb-4">
                <Bell size={32} className="text-gray-300" />
              </div>
              <p className="text-lg font-semibold text-gray-700 mb-1">All caught up!</p>
              <p className="text-gray-400 text-sm">No notifications right now. Check back later.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map(notif => {
                const nid = notif._id || notif.id;
                return (
                  <div
                    key={nid}
                    className={`group flex gap-4 p-5 sm:p-6 transition hover:bg-gray-50/80 ${getBg(notif.type, notif.read)}`}
                  >
                    <div className="flex-shrink-0 mt-0.5">{getIcon(notif.type)}</div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-3 mb-1">
                        <h3 className={`text-sm font-bold truncate ${notif.read ? 'text-gray-600' : 'text-gray-900'}`}>
                          {notif.title}
                        </h3>
                        <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">
                          {notif.time || (notif.createdAt ? new Date(notif.createdAt).toLocaleString() : '')}
                        </span>
                      </div>
                      <p className={`text-sm mb-3 leading-relaxed ${notif.read ? 'text-gray-500' : 'text-gray-700'}`}>
                        {notif.message}
                      </p>

                      <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!notif.read && (
                          <button
                            onClick={() => markAsRead(nid)}
                            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            <Check size={12} /> Mark read
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const replyText = window.prompt("Reply to this notification:");
                            if (replyText) {
                              api.post(`/auth/notifications/${nid}/respond`, { message: replyText })
                                .then(() => alert("Reply sent!"))
                                .catch(() => alert("Failed to send reply"));
                            }
                          }}
                          className="flex items-center gap-1 text-xs font-semibold text-blue-500 hover:text-blue-700"
                        >
                          <MessageSquare size={12} /> Reply
                        </button>
                        <button
                          onClick={() => deleteNotif(nid)}
                          className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                        >
                          <X size={12} /> Remove
                        </button>
                      </div>
                    </div>

                    {!notif.read && (
                      <div className="flex-shrink-0 flex items-start pt-2">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─── Root: role-aware ──────────────────────────────────── */
const Notifications = () => {
  const { user } = useAuth();
  if (!user) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user.role === 'admin' ? <AdminNotificationsPanel /> : <UserNotificationsInbox />;
};

export default Notifications;
