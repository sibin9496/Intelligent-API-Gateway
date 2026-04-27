import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Code, BookOpen, Zap, Shield, AlertCircle, Eye, ChevronRight } from 'react-feather';
import api from '../services/api';

const ApiDocumentation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [docData, setDocData] = useState({
    title: 'API Documentation',
    description: 'Complete guide to using the API Gateway',
    lastUpdated: new Date().toLocaleDateString()
  });
  const [selectedSection, setSelectedSection] = useState('overview');

  useEffect(() => {
    const fetchDocumentation = async () => {
      try {
        const { data } = await api.get('/admin/options');
        const docOption = data.find(opt => opt.category === 'general');
        if (docOption) {
          setDocData(prev => ({
            ...prev,
            ...docOption
          }));
        }
      } catch (error) {
        console.error('Failed to fetch documentation:', error);
      }
    };

    if (user?.role === 'admin') {
      fetchDocumentation();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sections = [
    {
      id: 'overview',
      title: 'Overview',
      icon: BookOpen,
      color: 'primary',
      content: `
        The API Gateway is a robust solution for managing, monitoring, and controlling API access across your infrastructure.
        
        Key Features:
        • Rate limiting and quota management
        • Request logging and analytics
        • Security controls and API key management
        • Real-time monitoring and alerts
        • Multi-user support with role-based access
      `
    },
    {
      id: 'authentication',
      title: 'Authentication',
      icon: Shield,
      color: 'danger',
      content: `
        Authentication Methods:
        
        1. API Key Authentication
           - Generate API keys from the dashboard
           - Include in X-API-Key header
           - Example: X-API-Key: your_api_key_here
        
        2. JWT Token Authentication
           - Obtain token via /auth/login endpoint
           - Include in Authorization header
           - Format: Bearer <token>
      `
    },
    {
      id: 'endpoints',
      title: 'Endpoints',
      icon: Code,
      color: 'secondary',
      content: `
        Main Endpoints:
        
        1. GET /api/status
           - Get API gateway status
           - No authentication required
           - Returns: { status: "healthy" }
        
        2. POST /api/request
           - Submit API request through gateway
           - Requires: X-API-Key header
           - Rate limited per API key
        
        3. GET /api/metrics
           - Retrieve usage metrics
           - Requires: Valid JWT token
           - Returns: { requests: X, blocked: Y, avgResponse: Z }
      `
    },
    {
      id: 'rate-limiting',
      title: 'Rate Limiting',
      icon: Zap,
      color: 'warning',
      content: `
        Rate Limiting Configuration:
        
        Default Limits:
        • Per minute: 60 requests
        • Per hour: 1,000 requests
        • Per day: 10,000 requests
        
        Custom Limits:
        - Contact admin to set custom limits
        - Limits can be configured per API key
        - Burst allowances available
      `
    },
    {
      id: 'errors',
      title: 'Error Handling',
      icon: AlertCircle,
      color: 'danger',
      content: `
        Error Response Format:
        {
          "error": "error_code",
          "message": "Human readable error message",
          "statusCode": 400,
          "timestamp": "2026-03-20T10:30:00Z"
        }
        
        Common Status Codes:
        • 400: Bad Request
        • 401: Unauthorized
        • 429: Rate Limit Exceeded
        • 500: Internal Server Error
      `
    }
  ];

  const currentSection = sections.find(s => s.id === selectedSection);
  const CurrentIcon = currentSection?.icon || BookOpen;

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
              <h1 className="text-3xl font-bold text-primary">API Documentation</h1>
              <p className="text-text-secondary text-sm">Complete technical reference</p>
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
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="card border border-light-200 sticky top-20">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Sections</h3>
              <nav className="space-y-2">
                {sections.map(section => {
                  const SectionIcon = section.icon;
                  const isActive = section.id === selectedSection;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setSelectedSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                        isActive
                          ? 'bg-primary/10 text-primary border border-primary/20'
                          : 'text-text-primary hover:bg-light-100 border border-transparent'
                      }`}
                    >
                      <SectionIcon size={18} />
                      <span className="text-sm font-medium">{section.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            <div className="card border border-light-200">
              {/* Section Header */}
              <div className="mb-6 pb-6 border-b border-light-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-lg bg-${currentSection?.color || 'primary'}/10`}>
                    <CurrentIcon size={28} className={`text-${currentSection?.color || 'primary'}`} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-text-primary">{currentSection?.title}</h2>
                    <p className="text-text-secondary text-sm">Last updated: {docData.lastUpdated}</p>
                  </div>
                </div>
              </div>

              {/* Section Content */}
              <div className="prose prose-sm max-w-none">
                <p className="text-text-secondary whitespace-pre-line leading-relaxed">
                  {currentSection?.content}
                </p>
              </div>

              {/* Code Example Box */}
              {selectedSection === 'authentication' && (
                <div className="mt-6 bg-light-50 rounded-lg p-4 border border-light-200">
                  <h4 className="font-semibold text-text-primary mb-2 flex items-center gap-2">
                    <Code size={18} />
                    Example Request
                  </h4>
                  <pre className="bg-light-200 rounded p-3 text-xs text-text-primary overflow-x-auto">
{`curl -X GET "https://api.gateway.local/api/metrics" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "X-API-Key: YOUR_API_KEY"`}
                  </pre>
                </div>
              )}

              {selectedSection === 'endpoints' && (
                <div className="mt-6 bg-success/10 rounded-lg p-4 border border-success/20">
                  <h4 className="font-semibold text-success mb-2 flex items-center gap-2">
                    <Eye size={18} />
                    Need to test these endpoints?
                  </h4>
                  <p className="text-sm text-text-secondary mb-3">
                    Use the endpoint tester in your dashboard to make test requests.
                  </p>
                  <button 
                    onClick={() => navigate('/endpoint-tester')}
                    className="btn-primary text-sm bg-success hover:bg-success/90"
                  >
                    Open Endpoint Tester
                  </button>
                </div>
              )}
            </div>

            {/* Related Links */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/openapi')}
                className="w-full text-left card border border-light-200 hover:shadow-lg transition cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-text-primary">OpenAPI Specification</h4>
                  <ChevronRight size={18} className="text-text-secondary opacity-50 group-hover:opacity-100 transition" />
                </div>
                <p className="text-sm text-text-secondary">Download OpenAPI/Swagger specs for integration</p>
              </button>
              <button
                onClick={() => navigate('/quick-start')}
                className="w-full text-left card border border-light-200 hover:shadow-lg transition cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-text-primary">Quick Start Guide</h4>
                  <ChevronRight size={18} className="text-text-secondary opacity-50 group-hover:opacity-100 transition" />
                </div>
                <p className="text-sm text-text-secondary">Get started with your first API call in 5 minutes</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiDocumentation;
