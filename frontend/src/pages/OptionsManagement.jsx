import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import QuickLinks from '../components/QuickLinks';
import { Trash2, Edit2, Plus, ArrowLeft, Save, X } from 'react-feather';

const OptionsManagement = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [options, setOptions] = useState([]);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(location.state?.selectedCategory || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    value: '',
    category: 'general',
    type: 'text'
  });

  // Check if current user is admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/user-dashboard');
    }
  }, [user, navigate]);

  const fetchOptions = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/options');
      setOptions(data);
      
      // Filter by selected category if provided
      if (selectedCategory) {
        const filtered = data.filter(opt => opt.category === selectedCategory);
        setFilteredOptions(filtered);
      } else {
        setFilteredOptions(data);
      }
    } catch (error) {
      setError('Failed to fetch options');
      console.error('Error fetching options:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, []);

  // Update filtered options when selected category changes
  useEffect(() => {
    if (selectedCategory) {
      const filtered = options.filter(opt => opt.category === selectedCategory);
      setFilteredOptions(filtered);
    } else {
      setFilteredOptions(options);
    }
  }, [selectedCategory, options]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      value: '',
      category: 'general',
      type: 'text'
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (optionData) => {
    setFormData({
      name: optionData.name,
      description: optionData.description,
      value: optionData.value,
      category: optionData.category,
      type: optionData.type
    });
    setEditingId(optionData._id);
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.value || !formData.category) {
      setError('All fields are required');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/admin/options/${editingId}`, formData);
        setSuccess('Option updated successfully');
      } else {
        await api.post('/admin/options', formData);
        setSuccess('Option created successfully');
      }
      
      fetchOptions();
      resetForm();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save option');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete option "${name}"?`)) {
      try {
        await api.delete(`/admin/options/${id}`);
        setSuccess('Option deleted successfully');
        fetchOptions();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.message || 'Failed to delete option');
      }
    }
  };

  const handleQuickLinkSelect = (option) => {
    setSelectedCategory(option.category);
  };

  const clearCategoryFilter = () => {
    setSelectedCategory(null);
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center mt-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-light-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary">Options Management</h1>
            <p className="text-text-secondary text-sm">Manage system options and configurations</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/admin-dashboard')}
              className="flex items-center gap-2 px-4 py-2 bg-light-200 text-text-primary rounded-lg hover:bg-light-300 transition"
            >
              <ArrowLeft size={18} />
              Back
            </button>
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              Add Option
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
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

        {/* Quick Links Navigation */}
        <QuickLinks onSelectOption={handleQuickLinkSelect} />

        {/* Category Filter Display */}
        {selectedCategory && (
          <div className="mb-6 p-4 bg-primary/10 rounded-lg border border-primary/20 flex justify-between items-center">
            <div>
              <p className="text-sm text-text-secondary">Filtering by category:</p>
              <p className="text-lg font-semibold text-primary capitalize">{selectedCategory}</p>
            </div>
            <button
              onClick={clearCategoryFilter}
              className="px-4 py-2 bg-white text-primary rounded-lg hover:bg-light-100 transition border border-primary"
            >
              Show All Categories
            </button>
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold text-text-primary mb-6">
              {editingId ? 'Edit Option' : 'Create New Option'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Option Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., Max API Calls"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="general">General</option>
                    <option value="payment">Payment</option>
                    <option value="notifications">Notifications</option>
                    <option value="security">Security</option>
                    <option value="performance">Performance</option>
                    <option value="alerts">Alerts</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="boolean">Boolean</option>
                    <option value="select">Select</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Value
                  </label>
                  <input
                    type="text"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    placeholder="e.g., 1000"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe this option..."
                  rows="3"
                  className="input-field"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2 bg-success hover:bg-success/90"
                >
                  <Save size={18} />
                  {editingId ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex items-center gap-2 px-6 py-2 bg-light-300 text-text-primary rounded-lg hover:bg-light-400 transition"
                >
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Options List */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-light-200">
            <h3 className="text-lg font-semibold text-text-primary">
              {selectedCategory ? `Options: ${selectedCategory}` : 'All Options'}
            </h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-text-secondary">Loading options...</div>
          ) : filteredOptions.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">
              {selectedCategory ? `No options found for "${selectedCategory}" category.` : 'No options found. Create one to get started!'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-light-100 border-b border-light-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Value</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Type</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Description</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOptions.map((option) => (
                    <tr key={option._id} className="table-row">
                      <td className="px-6 py-4 font-medium text-text-primary">{option.name}</td>
                      <td className="px-6 py-4">
                        <span className="badge-primary capitalize">
                          {option.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-text-secondary font-mono text-sm">{option.value}</td>
                      <td className="px-6 py-4 text-text-secondary text-sm">{option.type}</td>
                      <td className="px-6 py-4 text-text-secondary text-sm truncate">
                        {option.description}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleEdit(option)}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition mr-2"
                        >
                          <Edit2 size={16} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(option._id, option.name)}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-danger text-white rounded-lg hover:bg-danger/90 transition"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OptionsManagement;
