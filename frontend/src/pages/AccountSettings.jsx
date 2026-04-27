import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, User, Lock, Bell, Eye, AlertTriangle, Check, X } from 'react-feather';
import api from '../services/api';

const AccountSettings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('profile');
  const [accountData, setAccountData] = useState({
    username: user?.username || '',
    email: user?.email || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: user?.notifications?.emailAlerts ?? true,
    requestLogs: user?.notifications?.requestLogs ?? true,
    weeklyMail: user?.notifications?.weeklyMail ?? false,
    rateLimit: user?.notifications?.rateLimit ?? true,
  });
  const [changes, setChanges] = useState({
    profile: false,
    password: false,
    notifications: false
  });
  const [saving, setSaving] = useState({
    profile: false,
    password: false,
    notifications: false
  });
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [validations, setValidations] = useState({
    passwordMatch: true,
    passwordStrength: 'weak'
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      '⚠️ Are you sure you want to permanently delete your account?\n\nThis action CANNOT be undone. All your data will be erased.'
    );
    if (!confirmed) return;

    try {
      setDeletingAccount(true);
      await api.delete('/user/delete-account');
      // Clean up session completely
      logout();
      navigate('/login');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete account. Please try again.');
      setDeletingAccount(false);
    }
  };

  const validatePassword = (pwd) => {
    const strength = pwd.length >= 12 ? 'strong' : pwd.length >= 8 ? 'medium' : 'weak';
    setValidations(prev => ({ ...prev, passwordStrength: strength }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (name === 'newPassword') validatePassword(value);
    setChanges(prev => ({ ...prev, password: true }));
  };

  const handleNotificationChange = (setting) => {
    setNotificationSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    setChanges(prev => ({ ...prev, notifications: true }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setAccountData(prev => ({ ...prev, [name]: value }));
    setChanges(prev => ({ ...prev, profile: true }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(prev => ({ ...prev, profile: true }));
      const { data } = await api.put('/user/update-profile', accountData);
      setChanges(prev => ({ ...prev, profile: false }));
      
      // Update local storage user cleanly
      if (data.user && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        alert(data.message || 'Profile updated successfully');
        // Simple reload to refresh AuthContext efficiently
        window.location.reload();
      } else {
        alert('Profile updated successfully');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(prev => ({ ...prev, profile: false }));
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setValidations(prev => ({ ...prev, passwordMatch: false }));
      return;
    }
    try {
      setSaving(prev => ({ ...prev, password: true }));
      const { data } = await api.put('/user/update-password', passwordData);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setChanges(prev => ({ ...prev, password: false }));
      alert(data.message || 'Password changed successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(prev => ({ ...prev, password: false }));
    }
  };

  const handleSaveNotifications = async () => {
    try {
      setSaving(prev => ({ ...prev, notifications: true }));
      const { data } = await api.put('/user/update-notifications', notificationSettings);
      setChanges(prev => ({ ...prev, notifications: false }));
      alert(data.message || 'Notification settings updated');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update notifications');
    } finally {
      setSaving(prev => ({ ...prev, notifications: false }));
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const getPasswordStrengthColor = () => {
    if (validations.passwordStrength === 'strong') return 'bg-success';
    if (validations.passwordStrength === 'medium') return 'bg-warning';
    return 'bg-danger';
  };

  return (
    <div className="min-h-screen bg-light-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/user-dashboard')}
              className="p-2 hover:bg-light-100 rounded-lg transition"
            >
              <ArrowLeft size={24} className="text-text-secondary" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-primary">Account Settings</h1>
              <p className="text-text-secondary text-sm">Manage your account preferences</p>
            </div>
          </div>
          {user && (
            <button
              onClick={handleLogout}
              className="btn-primary flex items-center gap-2 bg-danger hover:bg-danger/90"
            >
              Logout
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Tabs */}
          <div className="lg:col-span-1">
            <div className="card border border-light-200 sticky top-20">
              <nav className="space-y-2">
                {tabs.map(tab => {
                  const TabIcon = tab.icon;
                  const isActive = tab.id === selectedTab;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                        isActive
                          ? 'bg-primary/10 text-primary border border-primary/20'
                          : 'text-text-primary hover:bg-light-100 border border-transparent'
                      }`}
                    >
                      <TabIcon size={20} />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {selectedTab === 'profile' && (
              <div className="card border border-light-200">
                <h2 className="text-2xl font-bold text-text-primary mb-6">Profile Information</h2>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Username</label>
                    <input
                      type="text"
                      name="username"
                      value={accountData.username}
                      onChange={handleProfileChange}
                      className="input-field"
                      placeholder="Your username"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={accountData.email}
                      onChange={handleProfileChange}
                      className="input-field"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Account Type</label>
                    <div className="input-field bg-light-100 text-text-secondary cursor-not-allowed">
                      {user?.role === 'admin' ? 'Administrator' : 'Standard User'}
                    </div>
                    <p className="text-xs text-text-secondary mt-2">Contact an admin to change account type</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Member Since</label>
                    <div className="input-field bg-light-100 text-text-secondary cursor-not-allowed">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                </div>

                {changes.profile && (
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving.profile}
                    className={`btn-primary w-full ${saving.profile ? 'bg-success/50 cursor-not-allowed' : 'bg-success hover:bg-success/90'}`}
                  >
                    {saving.profile ? 'Saving...' : 'Save Changes'}
                  </button>
                )}
              </div>
            )}

            {/* Password Tab */}
            {selectedTab === 'password' && (
              <div className="card border border-light-200">
                <h2 className="text-2xl font-bold text-text-primary mb-6">Change Password</h2>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                      placeholder="Enter current password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                      placeholder="Enter new password"
                    />
                    
                    {passwordData.newPassword && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-text-primary">Password Strength</span>
                          <span className={`text-xs font-semibold ${
                            validations.passwordStrength === 'strong' ? 'text-success' :
                            validations.passwordStrength === 'medium' ? 'text-warning' : 'text-danger'
                          }`}>
                            {validations.passwordStrength.toUpperCase()}
                          </span>
                        </div>
                        <div className="h-2 bg-light-200 rounded-full overflow-hidden">
                          <div className={`h-full ${getPasswordStrengthColor()} transition-all`}
                            style={{
                              width: validations.passwordStrength === 'strong' ? '100%' :
                                     validations.passwordStrength === 'medium' ? '66%' : '33%'
                            }}
                          />
                        </div>
                        <p className="text-xs text-text-secondary mt-2">
                          Minimum 8 characters for medium strength, 12+ for strong
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                      placeholder="Confirm new password"
                    />
                    {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                      <div className="mt-2 p-3 bg-danger/10 border border-danger/20 rounded-lg flex items-center gap-2">
                        <X size={18} className="text-danger" />
                        <p className="text-sm text-danger">Passwords do not match</p>
                      </div>
                    )}
                    {passwordData.confirmPassword && passwordData.newPassword === passwordData.confirmPassword && (
                      <div className="mt-2 p-3 bg-success/10 border border-success/20 rounded-lg flex items-center gap-2">
                        <Check size={18} className="text-success" />
                        <p className="text-sm text-success">Passwords match</p>
                      </div>
                    )}
                  </div>
                </div>

                {changes.password && (
                  <button
                    onClick={handleChangePassword}
                    className={`btn-primary w-full ${saving.password || !validations.passwordMatch ? 'bg-secondary/50 cursor-not-allowed' : 'bg-secondary hover:bg-secondary/90'}`}
                    disabled={saving.password || !validations.passwordMatch}
                  >
                    {saving.password ? 'Updating...' : 'Update Password'}
                  </button>
                )}
              </div>
            )}

            {/* Notifications Tab */}
            {selectedTab === 'notifications' && (
              <div className="card border border-light-200">
                <h2 className="text-2xl font-bold text-text-primary mb-6">Notification Preferences</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between p-4 bg-light-50 rounded-lg border border-light-200">
                    <div>
                      <h4 className="font-semibold text-text-primary">Email Alerts</h4>
                      <p className="text-sm text-text-secondary">Receive alerts for important events</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailAlerts}
                        onChange={() => handleNotificationChange('emailAlerts')}
                        className="sr-only peer"
                      />
                      <div className={`w-11 h-6 rounded-full transition ${
                        notificationSettings.emailAlerts ? 'bg-primary' : 'bg-light-300'
                      }`}></div>
                      <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition"
                        style={{
                          transform: notificationSettings.emailAlerts ? 'translateX(20px)' : 'translateX(0)'
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-light-50 rounded-lg border border-light-200">
                    <div>
                      <h4 className="font-semibold text-text-primary">Request Logs</h4>
                      <p className="text-sm text-text-secondary">Notifications for API request activity</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.requestLogs}
                        onChange={() => handleNotificationChange('requestLogs')}
                        className="sr-only peer"
                      />
                      <div className={`w-11 h-6 rounded-full transition ${
                        notificationSettings.requestLogs ? 'bg-primary' : 'bg-light-300'
                      }`}></div>
                      <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition"
                        style={{
                          transform: notificationSettings.requestLogs ? 'translateX(20px)' : 'translateX(0)'
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-light-50 rounded-lg border border-light-200">
                    <div>
                      <h4 className="font-semibold text-text-primary">Weekly Summary</h4>
                      <p className="text-sm text-text-secondary">Get a weekly email summary of your account</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.weeklyMail}
                        onChange={() => handleNotificationChange('weeklyMail')}
                        className="sr-only peer"
                      />
                      <div className={`w-11 h-6 rounded-full transition ${
                        notificationSettings.weeklyMail ? 'bg-primary' : 'bg-light-300'
                      }`}></div>
                      <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition"
                        style={{
                          transform: notificationSettings.weeklyMail ? 'translateX(20px)' : 'translateX(0)'
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-light-50 rounded-lg border border-light-200">
                    <div>
                      <h4 className="font-semibold text-text-primary">Rate Limit Warnings</h4>
                      <p className="text-sm text-text-secondary">Alert when approaching rate limits</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.rateLimit}
                        onChange={() => handleNotificationChange('rateLimit')}
                        className="sr-only peer"
                      />
                      <div className={`w-11 h-6 rounded-full transition ${
                        notificationSettings.rateLimit ? 'bg-primary' : 'bg-light-300'
                      }`}></div>
                      <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition"
                        style={{
                          transform: notificationSettings.rateLimit ? 'translateX(20px)' : 'translateX(0)'
                        }}
                      />
                    </label>
                  </div>
                </div>

                {changes.notifications && (
                  <button
                    onClick={handleSaveNotifications}
                    disabled={saving.notifications}
                    className={`btn-primary w-full ${saving.notifications ? 'bg-success/50 cursor-not-allowed' : 'bg-success hover:bg-success/90'}`}
                  >
                    {saving.notifications ? 'Saving...' : 'Save Preferences'}
                  </button>
                )}
              </div>
            )}

            {/* Danger Zone */}
            <div className="mt-6 card border border-danger/20 bg-danger/5">
              <div className="flex items-start gap-4">
                <AlertTriangle size={24} className="text-danger flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-danger mb-2">Danger Zone</h3>
                  <p className="text-sm text-text-secondary mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deletingAccount}
                    className={`btn-primary text-sm ${
                      deletingAccount
                        ? 'bg-danger/40 cursor-not-allowed'
                        : 'bg-danger hover:bg-danger/90'
                    }`}
                  >
                    {deletingAccount ? 'Deleting...' : 'Delete Account'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
