import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Globe, Code, Shield, Copy, Check } from 'react-feather';

const EndpointTester = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState('GET');
  const [endpoint, setEndpoint] = useState('/api/status');
  const [apiKey, setApiKey] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTest = async () => {
    setLoading(true);
    setError(null);
    const start = Date.now();
    try {
      // Direct call to gateway through the vite proxy
      const cleanPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      // Logic: if testing gateway, use the gateway prefix
      const url = cleanPath.startsWith('/api/status') ? '/api/status' : `/api/gateway${cleanPath}`;
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey || ''
        }
      });
      
      const data = await res.json();
      const duration = Date.now() - start;
      
      setResponse({
        status: res.status,
        time: `${duration}ms`,
        data: data
      });
    } catch (err) {
      console.error('Test Error:', err);
      setResponse({
        status: 500,
        time: `${Date.now() - start}ms`,
        data: { error: 'Connection Failed', message: 'Could not reach the Intelligent API Gateway server.' }
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-light-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate('/api-documentation')}
          className="flex items-center gap-2 text-text-secondary hover:text-primary transition mb-8 font-medium"
        >
          <ArrowLeft size={18} /> Back to API Docs
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-light-200 overflow-hidden">
          <div className="bg-gradient-to-r from-success to-emerald-500 p-8 text-white flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Play size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Endpoint Tester</h1>
                <p className="text-white/90 mt-1">Make live test requests to the API securely.</p>
              </div>
            </div>
            <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur-sm font-mono text-sm border border-white/30 hidden sm:block">
              Host: api.yourgateway.com
            </div>
          </div>

          <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Request Panel */}
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-text-primary border-b border-light-200 pb-2">Configure Request</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Method & Endpoint</label>
                  <div className="flex rounded-lg overflow-hidden border border-light-200 shadow-sm">
                    <select 
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="bg-light-100 border-r border-light-200 py-2.5 px-4 font-bold text-text-primary focus:outline-none"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                    <input 
                      type="text" 
                      value={endpoint}
                      onChange={(e) => setEndpoint(e.target.value)}
                      className="flex-1 py-2.5 px-4 font-mono text-sm focus:outline-none"
                      placeholder="/api/route"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1 flex justify-between">
                    <span>X-API-Key Header</span>
                    <span className="text-xs text-primary cursor-pointer hover:underline">Get key</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield size={16} className="text-text-secondary" />
                    </div>
                    <input 
                      type="password" 
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-light-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-mono text-sm"
                      placeholder="Enter your API Key (optional for /status)"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleTest}
                  disabled={loading}
                  className="w-full py-3 bg-success hover:bg-success/90 text-white font-bold rounded-lg transition shadow-md flex justify-center items-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <><Globe size={18} /> Send Request</>
                  )}
                </button>
              </div>
            </div>

            {/* Response Panel */}
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-light-200 pb-2">
                <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
                  <Code size={18} className="text-primary" /> Response
                </h3>
                {response && (
                  <div className="flex gap-3 items-center">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${response.status === 200 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                      {response.status === 200 ? '200 OK' : `${response.status} ERROR`}
                    </span>
                    <span className="text-xs text-text-secondary font-mono">{response.time}</span>
                  </div>
                )}
              </div>
              
              <div className="bg-[#0f172a] rounded-xl flex flex-col h-64 shadow-inner border border-slate-700 relative overflow-hidden group">
                {response ? (
                  <>
                    <button 
                      onClick={copyToClipboard}
                      className="absolute top-3 right-3 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 transition opacity-0 group-hover:opacity-100"
                      title="Copy JSON"
                    >
                      {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    </button>
                    <pre className="p-4 overflow-auto text-sm font-mono text-cyan-300 h-full">
                      {JSON.stringify(response.data, null, 2)}
                    </pre>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
                    <Globe size={32} className="opacity-50" />
                    <p className="text-sm font-medium">Hit Send Request to see results</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndpointTester;
