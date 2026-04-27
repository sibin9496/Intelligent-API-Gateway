import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Terminal, Code, CheckCircle, ArrowRight } from 'react-feather';

const QuickStart = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-light-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/api-documentation')}
          className="flex items-center gap-2 text-text-secondary hover:text-primary transition mb-8 font-medium"
        >
          <ArrowLeft size={18} /> Back to API Docs
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-light-200 overflow-hidden">
          <div className="bg-gradient-to-r from-secondary to-primary/80 p-8 text-white">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Zap size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Quick Start Guide</h1>
                <p className="text-white/90 mt-2">Get your first API call running in under 5 minutes.</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="space-y-12">
              {/* Step 1 */}
              <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-px bg-light-300 ml-6 -z-10 hidden sm:block"></div>
                
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-lg ring-4 ring-white">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-text-primary mb-3">Get your API Key</h3>
                    <p className="text-text-secondary mb-4 leading-relaxed">
                      First, you need an API key to authenticate your requests. If you haven't already, head over to your dashboard to generate one.
                    </p>
                    <div className="bg-light-50 border border-light-200 rounded-xl p-5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="text-success" size={24} />
                        <span className="font-medium text-text-primary">API Key required for all requests</span>
                      </div>
                      <button onClick={() => navigate('/user-dashboard')} className="px-4 py-2 bg-primary/10 text-primary font-medium rounded-lg hover:bg-primary/20 transition">
                        Go to Dashboard
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-px bg-light-300 ml-6 -z-10 hidden sm:block"></div>
                
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-full bg-secondary text-white flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-lg ring-4 ring-white">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-text-primary mb-3">Make your first request</h3>
                    <p className="text-text-secondary mb-4 leading-relaxed">
                      Use cURL or your favorite HTTP client to make a test request to our health endpoint. This verifies your API key is working correctly.
                    </p>
                    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700">
                      <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
                        <Terminal size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-400 font-mono">Terminal</span>
                      </div>
                      <pre className="p-4 text-sm font-mono text-emerald-400 overflow-x-auto">
{`curl -X GET "https://api.yourgateway.com/api/status" \\
  -H "X-API-Key: YOUR_API_KEY_HERE"`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="relative">
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-full bg-[#06b6d4] text-white flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-lg ring-4 ring-white">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-text-primary mb-3">Check the response</h3>
                    <p className="text-text-secondary mb-4 leading-relaxed">
                      If everything is configured correctly, you should receive a 200 OK response with the current system status.
                    </p>
                    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700 mb-6">
                      <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
                        <Code size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-400 font-mono">Response.json</span>
                      </div>
                      <pre className="p-4 text-sm font-mono text-cyan-300 overflow-x-auto">
{`{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-03-22T10:00:00Z"
}`}
                      </pre>
                    </div>

                    <div className="bg-primary/5 border-l-4 border-primary p-6 rounded-r-xl">
                      <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                        Next Steps <ArrowRight size={18} />
                      </h4>
                      <p className="text-text-secondary mb-4">
                        You're all set! Check out the full API documentation to see all available endpoints and features.
                      </p>
                      <button onClick={() => navigate('/api-documentation')} className="px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition shadow-md">
                        View Full Documentation
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickStart;
