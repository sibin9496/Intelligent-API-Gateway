import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [authMethod, setAuthMethod] = useState('email');
  const [countryCode, setCountryCode] = useState('+1');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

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

    if (!username || !password || (authMethod === 'email' ? !email : !phone)) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const fullPhone = `${countryCode}${phone.replace(/\D/g, '')}`;
      await register(username, authMethod === 'email' ? email : undefined, password, 'user', authMethod === 'phone' ? fullPhone : undefined, authMethod);

      setSuccess('Account created successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-jakarta">
      {/* ── Left Side: Visual ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-16">
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/auth_bg.png" 
            alt="Auth Background" 
            className="w-full h-full object-cover transform scale-x-[-1]"
          />
          <div className="absolute inset-0 bg-sky-500/40 backdrop-blur-[100px] bg-gradient-to-br from-sky-600/80 to-indigo-600/80"></div>
        </div>

        <div className="relative z-10 text-white">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter">GATEWAY</span>
          </div>

          <h1 className="text-6xl font-black leading-tight mb-6 animate-reveal">
            Build secure <br /> <span className="text-indigo-200">infrastructure.</span>
          </h1>
          <p className="text-white/80 text-xl font-medium max-w-lg leading-relaxed animate-reveal delay-100">
            Join the elite circle of developers deploying mission-critical APIs on our platform.
          </p>

          <div className="mt-12 space-y-4 animate-reveal delay-200">
            {[
              'Enterprise-grade security by default',
              'Global edge network distribution',
              'Real-time observability & alerts'
            ].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center border border-white/30">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="font-bold">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white/60 text-sm font-semibold tracking-wide uppercase">
            Start your 14-day free trial today.
          </p>
        </div>
      </div>

      {/* ── Right Side: Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/30 overflow-y-auto">
        <div className="w-full max-w-lg animate-reveal py-10">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-3">Create Account</h2>
            <p className="text-slate-500 font-bold">Start building and scaling your APIs today.</p>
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
              type="button"
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${authMethod === 'email' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setAuthMethod('email'); setError(''); }}
            >
              Secure Email
            </button>
            <button 
              type="button"
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${authMethod === 'phone' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setAuthMethod('phone'); setError(''); }}
            >
              Secure Phone
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Username</label>
                <input
                  type="text"
                  required
                  className="input-premium"
                  placeholder="jdoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              
              {authMethod === 'phone' ? (
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Phone Number</label>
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
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Email Address</label>
                  <input
                    type="email"
                    required
                    className="input-premium"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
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

            <div className="flex items-center gap-2 ml-1">
              <input type="checkbox" id="terms" required className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" />
              <label htmlFor="terms" className="text-sm font-bold text-slate-600">
                I agree to the <span className="text-indigo-600 cursor-pointer">Terms & Conditions</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-premium-primary w-full py-4 text-base shadow-xl disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : 'Start Free Trial'}
            </button>
          </form>

          <div className="mt-8 text-center text-slate-500 font-bold">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-black hover:underline ml-1">Sign in →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
