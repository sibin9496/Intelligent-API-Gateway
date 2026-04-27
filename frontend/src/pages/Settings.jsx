import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Lock, Zap, Settings as SettingsIcon, Bell, 
  Save, RefreshCw, Check, Shield, AlertCircle
} from 'react-feather';

const Settings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [settings, setSettings] = useState({
    siteName: '',
    maintenanceMode: false,
    allowRegistration: true,
    emailNotifications: true,
    apiAccess: true
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/user-dashboard');
    }
  }, [user, navigate]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/settings');
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Failed to load settings', err);
      setError('Failed to load system settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      const { data } = await api.put('/admin/settings', settings);
      
      if (data.success) {
        setSuccess('Settings saved successfully!');
        setSettings(data.settings);
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      console.error('Save error:', err);
      setError(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="p-8 max-w-4xl mx-auto animate-reveal">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-2xl">
              <SettingsIcon className="text-primary" />
            </div>
            System Settings
          </h1>
          <p className="text-slate-500 font-medium mt-2">Manage global configurations and system behavior.</p>
        </div>
        
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 active:scale-95"
        >
          {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      {/* Status Feedback */}
      {success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 flex items-center gap-3 animate-slide-up">
          <Check size={20} />
          <span className="font-bold">{success}</span>
        </div>
      )}
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-center gap-3 animate-slide-up">
          <AlertCircle size={20} />
          <span className="font-bold">{error}</span>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-4 text-slate-400">
            <RefreshCw size={40} className="animate-spin" />
            <p className="font-bold uppercase tracking-widest text-xs">Synchronizing System State...</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden">
            <div className="p-10 space-y-10">
              
              {/* Site Name */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-xl">
                    <Shield size={20} className="text-blue-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Platform Identity</h3>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Site Title</label>
                  <input 
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => setSettings({...settings, siteName: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold"
                    placeholder="Enter platform name..."
                  />
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Toggles Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                
                {/* Maintenance Mode */}
                <SettingToggle 
                  label="Maintenance Mode"
                  description="Disable public access to the gateway for updates."
                  icon={Lock}
                  color="red"
                  isActive={settings.maintenanceMode}
                  onToggle={() => toggleSetting('maintenanceMode')}
                />

                {/* Allow Registration */}
                <SettingToggle 
                  label="New Registrations"
                  description="Allow new users to create accounts on the platform."
                  icon={Zap}
                  color="amber"
                  isActive={settings.allowRegistration}
                  onToggle={() => toggleSetting('allowRegistration')}
                />

                {/* Email Notifications */}
                <SettingToggle 
                  label="System Notifications"
                  description="Send automated emails for critical system events."
                  icon={Bell}
                  color="purple"
                  isActive={settings.emailNotifications}
                  onToggle={() => toggleSetting('emailNotifications')}
                />

                {/* API Access */}
                <SettingToggle 
                  label="Global API Access"
                  description="Enable or disable all outgoing API gateway traffic."
                  icon={Shield}
                  color="emerald"
                  isActive={settings.apiAccess}
                  onToggle={() => toggleSetting('apiAccess')}
                />

              </div>
            </div>
            
            <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center gap-3">
              <AlertCircle size={18} className="text-slate-400" />
              <p className="text-slate-400 text-xs font-medium">Some changes may require a server restart to take full effect.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SettingToggle = ({ label, description, icon: Icon, color, isActive, onToggle }) => {
  const colors = {
    red: 'bg-red-500',
    amber: 'bg-amber-500',
    purple: 'bg-purple-500',
    emerald: 'bg-emerald-500'
  };

  return (
    <div className="flex items-start justify-between gap-4 group">
      <div className="flex gap-4">
        <div className={`p-3 rounded-2xl ${isActive ? colors[color] + ' text-white' : 'bg-slate-100 text-slate-400'} transition-all duration-300 shadow-lg ${isActive ? 'shadow-' + color + '-200' : ''}`}>
          <Icon size={20} />
        </div>
        <div>
          <h4 className="font-bold text-slate-900 mb-1">{label}</h4>
          <p className="text-slate-500 text-xs leading-relaxed max-w-[200px]">{description}</p>
        </div>
      </div>
      
      <button
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${isActive ? colors[color] : 'bg-slate-200'}`}
      >
        <span
          className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-300 ease-in-out ${isActive ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
};

export default Settings;