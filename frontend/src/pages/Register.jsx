import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Register = () => {
  const [step, setStep] = useState(1); // 1: Info, 2: OTP, 3: Password
  const [authMethod, setAuthMethod] = useState('email');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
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

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!username || !email) {
      setError('Please enter your name and email');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post('/auth/send-otp', { email });
      if (data.success) {
        setSuccess('Verification code sent to your email!');
        setStep(2);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp) {
      setError('Please enter the verification code');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      if (data.success) {
        setSuccess('Email verified successfully!');
        setStep(3);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      await register(username, email, password, 'user', otp);
      setSuccess('Registration successful! Redirecting...');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-jakarta">
      {/* ── Left Side: Visual ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-sky-500/40 backdrop-blur-[100px] bg-gradient-to-br from-indigo-600 to-sky-500"></div>
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-sky-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10 text-white">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter">GATEWAY</span>
          </div>

          <h1 className="text-6xl font-black leading-tight mb-6 animate-reveal">
            Verify & <br /> <span className="text-indigo-200">Secure.</span>
          </h1>
          <p className="text-white/80 text-xl font-medium max-w-lg leading-relaxed animate-reveal delay-100">
            Enterprise-grade authentication starts with a verified identity. Secure your gateway today.
          </p>

          <div className="mt-12 space-y-4 animate-reveal delay-200">
            {[
              'OTP-verified email registration',
              'End-to-end encrypted infrastructure',
              'Instant access to API analytics'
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
            TRUSTED BY 10,000+ DEVELOPERS
          </p>
        </div>
      </div>

      {/* ── Right Side: Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/30 overflow-y-auto">
        <div className="w-full max-w-lg animate-reveal py-10">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-3">
              {step === 1 && "Create Account"}
              {step === 2 && "Verify Email"}
              {step === 3 && "Set Password"}
            </h2>
            <p className="text-slate-500 font-bold">
              {step === 1 && "Start by verifying your email address."}
              {step === 2 && `Enter the 6-digit code sent to ${email}`}
              {step === 3 && "Almost there! Choose a secure password."}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-100 p-4 rounded-2xl mb-8 text-sm font-bold flex items-center gap-3 animate-shake">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-4 rounded-2xl mb-8 text-sm font-bold flex items-center gap-3 animate-reveal">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {success}
            </div>
          )}

          {/* STEP 1: INFO */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="input-premium"
                  placeholder="John Doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              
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

              <button
                type="submit"
                disabled={loading}
                className="btn-premium-primary w-full py-4 text-base shadow-xl disabled:opacity-50"
              >
                {loading ? "Sending Code..." : "Send Verification Code"}
              </button>
            </form>
          )}

          {/* STEP 2: OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div className="space-y-4 text-center">
                <label className="text-xs font-black text-slate-900 uppercase tracking-widest">Enter Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  className="input-premium text-center text-3xl tracking-[1rem] font-black"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-premium-primary w-full py-4 text-base shadow-xl"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <button 
                type="button" 
                onClick={() => setStep(1)}
                className="w-full text-sm font-bold text-slate-500 hover:text-indigo-600 transition"
              >
                ← Use a different email
              </button>
            </form>
          )}

          {/* STEP 3: PASSWORD */}
          {step === 3 && (
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 uppercase tracking-widest ml-1">Create Password</label>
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
                <p className="text-[10px] text-slate-400 font-bold ml-1">Minimum 6 characters</p>
              </div>

              <div className="flex items-center gap-2 ml-1">
                <input type="checkbox" id="terms" required className="w-4 h-4 text-indigo-600 rounded border-slate-300" />
                <label htmlFor="terms" className="text-sm font-bold text-slate-600">
                  I agree to the <span className="text-indigo-600 cursor-pointer">Terms & Conditions</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-premium-primary w-full py-4 text-base shadow-xl"
              >
                {loading ? "Creating Account..." : "Complete Registration"}
              </button>
            </form>
          )}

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

