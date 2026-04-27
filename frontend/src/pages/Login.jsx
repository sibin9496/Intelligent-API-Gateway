import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [authMethod, setAuthMethod] = useState('email');
  const [countryCode, setCountryCode] = useState('+1');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
    }
    if (location.state?.identifier || location.state?.email) {
      const id = location.state.identifier || location.state.email;
      setIdentifier(id);
      if (id && !id.includes('@')) setAuthMethod('phone');
    }
  }, [location]);

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin-dashboard', { replace: true });
    } else if (user) {
      navigate('/user-dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!identifier || !password) {
      setError(`Please fill in your ${authMethod} and password`);
      return;
    }

    try {
      setLoading(true);
      const fullIdentifier = authMethod === 'phone' 
        ? `${countryCode}${identifier.replace(/\D/g, '')}` 
        : identifier;

      await login(fullIdentifier, password);
      
      setSuccess('Login successful! Welcome back.');
    } catch (err) {
      const response = err.response?.data;
      setError(response?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-jakarta">
      {/* ── Left Side: Modern Visual ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-16">
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/auth_bg.png" 
            alt="Auth Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-indigo-600/40 backdrop-blur-[100px] bg-gradient-to-br from-indigo-600/80 to-sky-400/80"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 text-white mb-12">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter">GATEWAY</span>
          </div>

          <h1 className="text-6xl font-black text-white leading-tight mb-6 animate-reveal">
            Master your APIs <br /> with <span className="text-sky-200">intelligence.</span>
          </h1>
          <p className="text-indigo-50 text-xl font-medium max-w-lg leading-relaxed opacity-90 animate-reveal delay-100">
            Secure, scale, and monitor your entire infrastructure with world-class engineering.
          </p>
        </div>

        <div className="relative z-10 mt-auto">
          <div className="flex gap-4 mb-8">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="User" />
                </div>
              ))}
            </div>
            <p className="text-white font-bold">Trusted by 2,000+ engineers</p>
          </div>
          <p className="text-indigo-100/60 text-sm font-semibold tracking-wide uppercase">
            &copy; 2026 Intelligent API Gateway Inc.
          </p>
        </div>
      </div>

      {/* ── Right Side: Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/30">
        <div className="w-full max-w-md animate-reveal">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-3">Sign In</h2>
            <p className="text-slate-500 font-bold">Enter your details to access your dashboard</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-100 p-4 rounded-2xl mb-8 text-sm font-bold flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-4 rounded-2xl mb-8 text-sm font-bold flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {success}
            </div>
          )}

          <div className="flex bg-slate-100 p-1 rounded-xl mb-8 shadow-inner-sm">
            <button 
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${authMethod === 'email' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setAuthMethod('email'); setIdentifier(''); setError(''); }}
            >
              Email Address
            </button>
            <button 
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${authMethod === 'phone' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setAuthMethod('phone'); setIdentifier(''); setError(''); }}
            >
              Phone Number
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-900 uppercase tracking-widest ml-1">
                {authMethod === 'email' ? 'Email Address' : 'Phone Number'}
              </label>
              
              {authMethod === 'phone' ? (
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="input-premium w-24 px-2"
                  >
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+44">🇬🇧 +44</option>
                    <option value="+61">🇦🇺 +61</option>
                    <option value="+81">🇯🇵 +81</option>
                    <option value="+49">🇩🇪 +49</option>
                    <option value="+33">🇫🇷 +33</option>
                  </select>
                  <input
                    type="tel"
                    required
                    className="input-premium flex-1"
                    placeholder="555-000-0000"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              ) : (
                <input
                  type="email"
                  required
                  className="input-premium"
                  placeholder="name@company.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="input-premium w-full pr-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 font-bold text-xs uppercase"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-premium-primary w-full py-4 text-base shadow-xl disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : 'Access Dashboard'}
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-slate-100 text-center">
            <p className="text-slate-500 font-bold">
              New to Gateway?{' '}
              <Link to="/register" className="text-indigo-600 font-black hover:underline ml-1">Create an account free →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;